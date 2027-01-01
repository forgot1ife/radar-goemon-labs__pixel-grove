window.pixelBatch("9441-mono",[
function(){
const char_red_mage_mono = (() => {
  // 赤魔道士　12fps・48コマ
  const DIM = 156;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = DIM;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(DIM, DIM);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(DIM * DIM);
  const lay = new Uint8Array(DIM * DIM);
  let x0b = DIM, y0b = DIM, x1b = 0, y1b = 0;

  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function bayer(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function noise(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  function inkDot(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 3 || y < 3 || x >= DIM - 3 || y >= DIM - 3 || !c) return;
    buf[y * DIM + x] = c;
  }
  function put(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 5 || y < 5 || x >= DIM - 5 || y >= DIM - 5) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    lay[y * DIM + x] = v;
    if (x < x0b) x0b = x;
    if (x > x1b) x1b = x;
    if (y < y0b) y0b = y;
    if (y > y1b) y1b = y;
  }
  function layer(draw, edgeW = 2) {
    x0b = DIM; y0b = DIM; x1b = 0; y1b = 0;
    draw();
    if (x1b < x0b) return;
    const r = Math.ceil(edgeW);
    const r2 = edgeW * edgeW + 0.35;
    for (let y = y0b; y <= y1b; y++) {
      const row = y * DIM;
      for (let x = x0b; x <= x1b; x++) {
        const idx = row + x;
        const v = lay[idx];
        if (!v) continue;
        if (edgeW > 0) {
          const inner = lay[idx - 1] && lay[idx + 1] && lay[idx - DIM] && lay[idx + DIM];
          if (!inner) {
            for (let dy = -r; dy <= r; dy++) {
              const ty = y + dy;
              if (ty < 3 || ty >= DIM - 3) continue;
              for (let dx = -r; dx <= r; dx++) {
                if (dx * dx + dy * dy > r2) continue;
                const tx = x + dx;
                if (tx < 3 || tx >= DIM - 3) continue;
                const ti = ty * DIM + tx;
                if (!lay[ti]) buf[ti] = 1;
              }
            }
          }
        }
        buf[idx] = v;
      }
    }
    for (let y = y0b; y <= y1b; y++) lay.fill(0, y * DIM + x0b, y * DIM + x1b + 1);
  }
  function ellipse(cx, cy, rx, ry, col) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= Math.floor(cy + b); y++) {
      const v = (y - cy) / b;
      const sx = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - sx); x <= Math.floor(cx + sx); x++) put(x, y, col);
    }
  }
  function poly(pts, col) {
    let minY = 999, maxY = -999;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][1] < minY) minY = pts[i][1];
      if (pts[i][1] > maxY) maxY = pts[i][1];
    }
    for (let y = Math.ceil(minY - 0.1); y <= Math.floor(maxY + 0.1); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const ax = pts[j][0], ay = pts[j][1];
        const bx = pts[i][0], by = pts[i][1];
        if ((ay <= sy) !== (by <= sy)) xs.push(ax + (sy - ay) * (bx - ax) / (by - ay));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) put(x, y, col);
      }
    }
  }
  function stroke(x0, y0, x1, y1, r, col) {
    const dist = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= dist; i++) {
      const t = i / dist;
      const x = x0 + (x1 - x0) * t;
      const y = y0 + (y1 - y0) * t;
      if (r <= 0.6) put(x, y, col);
      else ellipse(x, y, r, r, col);
    }
  }
  function curve(pts, r, col) {
    for (let i = 1; i < pts.length; i++) stroke(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, col);
  }
  function drawStar(cx, cy, r) {
    const ri = Math.round(r);
    if (ri < 2) return;
    for (let d = -ri - 1; d <= ri + 1; d++) {
      inkDot(cx + d, cy - 1, 1); inkDot(cx + d, cy + 1, 1);
      inkDot(cx - 1, cy + d, 1); inkDot(cx + 1, cy + d, 1);
    }
    inkDot(cx - ri - 2, cy, 1); inkDot(cx + ri + 2, cy, 1);
    inkDot(cx, cy - ri - 2, 1); inkDot(cx, cy + ri + 2, 1);
    for (let d = -ri; d <= ri; d++) { inkDot(cx + d, cy, 2); inkDot(cx, cy + d, 2); }
    if (ri >= 4) {
      inkDot(cx - 1, cy - 1, 2); inkDot(cx + 1, cy - 1, 2);
      inkDot(cx - 1, cy + 1, 2); inkDot(cx + 1, cy + 1, 2);
    }
  }

  // 赤いコート用の斜線＋網点トーン
  function redTone(x, y, l) {
    if (l > 0.86) return 2;
    if (l < 0.16) return 1;
    const h1 = ((x + y) % 5 + 5) % 5 === 0;
    const h2 = ((x - y) % 6 + 6) % 6 === 0;
    if (l < 0.34) return (h1 || h2 || bayer(x, y) > l + 0.18) ? 1 : 2;
    if (l < 0.58) return (h1 || bayer(x, y) > l + 0.08) ? 1 : 2;
    return bayer(x, y) < l ? 2 : 1;
  }
  function darkCapeTone(x, y, l) {
    if (l > 0.88) return 2;
    if (l > 0.55) return bayer(x, y) < (l - 0.32) ? 2 : 1;
    const sp = ((x - y * 2) % 7 + 7) % 7 === 0 && l > 0.28;
    return sp ? 2 : 1;
  }
  function skinTone(x, y, l) {
    return bayer(x, y) < clamp(l, 0.12, 1.0) ? 2 : 1;
  }
  function hairTone(x, y, l) {
    const strand = ((x * 2 + y) % 6 + 6) % 6 === 0;
    if (l > 0.72) return 2;
    return (strand || bayer(x, y) > l) ? 1 : 2;
  }
  function bladeTone(x, y, diag) {
    const band = Math.sin((diag) * 0.22) * 0.5 + 0.5;
    if (band > 0.62) return 2;
    if (band > 0.35) return bayer(x, y) < 0.65 ? 2 : 1;
    return 1;
  }

  function render(f) {
    const ph = (f / 48) * Math.PI * 2;
    const bob = Math.round(Math.sin(ph) * 2.0);
    const wind = Math.sin(ph);
    const wind2 = Math.sin(ph - 0.9);
    const blink = (f >= 32 && f <= 34);
    const glint = (f % 24) / 24;

    // マント（背面）
    layer(() => {
      const sway = wind * 4.5;
      poly([
        [52, 82 + bob], [96, 82 + bob],
        [106 + sway * 0.7, 114 + bob], [110 + sway, 128 + bob * 0.5],
        [94 + sway * 0.4, 122 + bob], [82, 128 + bob],
        [58 - sway * 0.3, 126 + bob], [44 - sway * 0.6, 130 + bob * 0.5],
        [40 - sway * 0.4, 110 + bob]
      ], (x, y) => {
        const l = clamp(0.25 + (92 - x) * 0.008 + (116 - y) * 0.007, 0.1, 0.9);
        return darkCapeTone(x, y, l);
      });
      // マントの明るい縁ハイライト
      curve([[45 - sway * 0.4, 108 + bob], [49 - sway * 0.3, 124 + bob]], 0.7, 2);
      curve([[96, 88 + bob], [104 + sway * 0.6, 115 + bob]], 0.7, 2);
    }, 2.4);

    // 脚とブーツ
    layer(() => {
      poly([[60, 118 + bob * 0.4], [72, 118 + bob * 0.4], [70, 134], [58, 134]], (x, y) =>
        bayer(x, y) < (x < 64 ? 0.52 : 0.22) ? 2 : 1);
      poly([[78, 118 + bob * 0.4], [91, 118 + bob * 0.4], [92, 134], [80, 134]], (x, y) =>
        bayer(x, y) < (x < 84 ? 0.48 : 0.18) ? 2 : 1);
    }, 2);
    // 左ブーツ・右ブーツ
    layer(() => {
      poly([[56, 126], [71, 126], [71, 139], [52, 141], [51, 135], [56, 132]], (x, y) =>
        (y < 130 && x < 63) ? (bayer(x, y) < 0.7 ? 2 : 1) : (y > 137 ? 1 : (bayer(x, y) < 0.2 ? 2 : 1)));
      stroke(57, 130, 68, 130, 0.8, 2);
      stroke(54, 136, 61, 135, 0.6, 2);
    }, 2);
    layer(() => {
      poly([[79, 126], [94, 126], [96, 133], [101, 136], [100, 141], [79, 139]], (x, y) =>
        (y < 130 && x < 87) ? (bayer(x, y) < 0.7 ? 2 : 1) : (y > 137 ? 1 : (bayer(x, y) < 0.18 ? 2 : 1)));
      stroke(82, 130, 92, 130, 0.8, 2);
      stroke(86, 136, 95, 137, 0.6, 2);
    }, 2);

    // 赤コートの裾と胴体
    layer(() => {
      const sway = wind * 2.2;
      poly([
        [54, 82 + bob], [94, 82 + bob],
        [98 + sway * 0.4, 108 + bob], [101 + sway, 125 + bob],
        [81, 122 + bob], [76, 108 + bob],
        [71, 122 + bob], [48 - sway * 0.6, 126 + bob],
        [51, 104 + bob]
      ], (x, y) => {
        const fold = Math.sin((x - 74) * 0.24) * 0.18;
        const l = clamp(0.68 - (x - 50) * 0.008 - (y - 82) * 0.007 + fold, 0.14, 0.92);
        return redTone(x, y, l);
      });
      // 中央の白いインナーシャツと襟飾り
      poly([[68, 84 + bob], [81, 84 + bob], [79, 105 + bob], [70, 105 + bob]], (x, y) =>
        (y < 92 + bob || x < 74) ? 2 : (bayer(x, y) < 0.68 ? 2 : 1));
      curve([[67, 84 + bob], [66, 105 + bob], [50 - sway * 0.5, 124 + bob]], 1.2, 2);
      curve([[82, 84 + bob], [83, 105 + bob], [99 + sway * 0.8, 123 + bob]], 1.1, 2);
      // 胸元のタイ
      poly([[72, 84 + bob], [77, 84 + bob], [78, 95 + bob], [74.5, 99 + bob], [71, 95 + bob]], 1);
      put(74, 88 + bob, 2); put(75, 88 + bob, 2);
      // ベルトと大きなバックル
      poly([[53, 101 + bob], [95, 101 + bob], [96, 108 + bob], [52, 108 + bob]], 1);
      poly([[70, 99 + bob], [80, 99 + bob], [80, 109 + bob], [70, 109 + bob]], 2);
      poly([[72.5, 101.5 + bob], [77.5, 101.5 + bob], [77.5, 106.5 + bob], [72.5, 106.5 + bob]], 1);
      put(75, 104 + bob, 2);
      // 肩ケープ（コート上段）
      poly([[47, 82 + bob], [102, 82 + bob], [105, 93 + bob], [89, 97 + bob], [74, 92 + bob], [59, 97 + bob], [44, 93 + bob]], (x, y) => {
        const l = clamp(0.72 - (x - 45) * 0.007 - (y - 82) * 0.015, 0.2, 0.94);
        return redTone(x, y, l);
      });
      curve([[45, 92 + bob], [59, 95 + bob], [74, 90 + bob], [89, 95 + bob], [103, 92 + bob]], 0.9, 2);
    }, 2.2);

    // 右腕と魔導書（画面左）
    layer(() => {
      curve([[53, 86 + bob], [41, 96 + bob], [39, 104 + bob]], 5.5, (x, y) =>
        redTone(x, y, clamp(0.66 - (y - 86) * 0.015, 0.22, 0.85)));
      ellipse(38, 103 + bob, 5.2, 4.0, 2);
    }, 2);
    // 開いた魔導書
    const bookY = bob + Math.round(Math.sin(ph - 0.6) * 2);
    layer(() => {
      // 表紙（黒革）
      poly([[15, 86 + bookY], [33, 90 + bookY], [48, 84 + bookY], [46, 111 + bookY], [32, 116 + bookY], [14, 110 + bookY]], 1);
      // 左ページ
      poly([[18, 88 + bookY], [32, 92 + bookY], [31, 112 + bookY], [17, 108 + bookY]], 2);
      // 右ページ
      poly([[33, 92 + bookY], [45, 87 + bookY], [44, 108 + bookY], [32, 112 + bookY]], 2);
      // ページの文字ラインと紋章
      for (let i = 0; i < 4; i++) {
        stroke(20, 93 + i * 4 + bookY, 29, 95 + i * 4 + bookY, 0.55, 1);
      }
      ellipse(39, 97 + bookY, 3.2, 3.8, 1);
      ellipse(39, 97 + bookY, 1.8, 2.2, 2);
      stroke(35, 105 + bookY, 42, 102 + bookY, 0.55, 1);
      stroke(35, 108 + bookY, 41, 105 + bookY, 0.55, 1);
      // ページ端の丸み線
      stroke(32, 92 + bookY, 32, 112 + bookY, 0.8, 1);
    }, 2);

    // 左腕と細剣レイピア（画面右）
    const swAng = Math.sin(ph) * 0.04;
    const hdx = Math.round(Math.sin(swAng) * 16);
    layer(() => {
      curve([[95, 86 + bob], [108, 92 + bob], [116, 86 + bob]], 5.2, (x, y) =>
        redTone(x, y, clamp(0.62 - (x - 95) * 0.012 - (y - 86) * 0.015, 0.2, 0.88)));
      ellipse(116, 85 + bob, 4.8, 4.5, 2);
    }, 2);
    // 細剣レイピア
    layer(() => {
      const gx = 117, gy = 84 + bob;
      const tx = 138 + hdx * 0.3, ty = 32 + bob * 0.5;
      // 刃
      poly([
        [gx - 1, gy - 6],
        [tx, ty],
        [gx + 7, gy - 1]
      ], (x, y) => bladeTone(x, y, x - y));
      stroke(gx + 2, gy - 3, tx, ty, 0.9, 2);
      // 鍔（ベルガード）と柄
      ellipse(gx, gy, 8.2, 6.2, (x, y) => {
        const l = clamp(0.95 - ((x - gx) + (y - gy)) * 0.07, 0.15, 1);
        return bayer(x, y) < l ? 2 : 1;
      });
      curve([[gx - 6, gy + 1], [gx - 1, gy + 6], [gx + 6, gy + 4]], 1.0, 1);
      stroke(gx - 3, gy + 5, gx - 8, gy + 14, 2.0, 1);
      stroke(gx - 2, gy + 6, gx - 6, gy + 12, 0.5, 2);
      ellipse(gx - 8, gy + 15, 2.8, 2.8, 2);
    }, 1.9);

    // 頭部（髪・顔）
    layer(() => {
      // 後ろ髪
      poly([[46, 56 + bob], [102, 56 + bob], [106, 78 + bob], [96, 84 + bob], [52, 84 + bob], [44, 76 + bob]], (x, y) =>
        hairTone(x, y, clamp(0.62 - (y - 56) * 0.014, 0.14, 0.8)));
      // 顔輪郭
      ellipse(75, 67 + bob, 21, 18, (x, y) => {
        const u = (x - 75) / 21, v = (y - (67 + bob)) / 18;
        const l = v < -0.2 ? 0.55 : (u * u + v * v > 0.72 ? 0.74 : 0.98);
        return skinTone(x, y, l);
      });
      // 前髪
      poly([
        [52, 52 + bob], [98, 52 + bob], [98, 63 + bob],
        [89, 58 + bob], [84, 65 + bob], [76, 57 + bob],
        [68, 65 + bob], [62, 57 + bob], [53, 66 + bob]
      ], (x, y) => hairTone(x, y, clamp(0.75 - (y - 52) * 0.025, 0.18, 0.9)));
      // 目（りりしく可愛い1bit表現）
      if (blink) {
        curve([[62, 68 + bob], [67, 70 + bob], [71, 68 + bob]], 1.1, 1);
        curve([[80, 68 + bob], [84, 70 + bob], [89, 68 + bob]], 1.1, 1);
      } else {
        for (const ex of [66, 85]) {
          ellipse(ex, 69 + bob, 4.2, 5.2, 1);
          ellipse(ex - 0.8, 67.2 + bob, 1.8, 2.0, 2);
          put(ex + 1.4, 71.2 + bob, 2);
          stroke(ex - 5, 64 + bob, ex + 4, 63.5 + bob, 0.85, 1);
        }
      }
      // 眉
      stroke(61, 61 + bob, 70, 62 + bob, 0.9, 1);
      stroke(80, 62 + bob, 89, 60.5 + bob, 0.9, 1);
      // 頬のハッチング
      stroke(57, 74 + bob, 59, 76 + bob, 0.45, 1);
      stroke(60, 74 + bob, 62, 76 + bob, 0.45, 1);
      stroke(89, 74 + bob, 91, 76 + bob, 0.45, 1);
      stroke(92, 74 + bob, 94, 76 + bob, 0.45, 1);
      // 不敵な口元
      curve([[71, 77 + bob], [75.5, 79 + bob], [80, 76.5 + bob]], 0.9, 1);
    }, 2.2);

    // 羽根（帽子左に大きく優雅になびく）
    layer(() => {
      const fsw = wind2 * 5.0;
      const pts = [
        [52, 42 + bob],
        [40, 26 + bob + fsw * 0.4],
        [24, 16 + bob + fsw * 0.8],
        [14, 18 + bob + fsw],
        [22, 27 + bob + fsw * 0.7],
        [35, 36 + bob + fsw * 0.4],
        [48, 46 + bob]
      ];
      poly(pts, (x, y) => {
        const edge = (x - 14) * 0.015 + (y - 16) * 0.008;
        const barb = ((x * 2 - y) % 5 + 5) % 5 === 0;
        return (barb && edge < 0.45) ? 1 : (bayer(x, y) < 0.88 ? 2 : 1);
      });
      curve([[50, 44 + bob], [34, 30 + bob + fsw * 0.5], [16, 19 + bob + fsw * 0.9]], 0.85, 1);
      // 羽根の切り込み
      stroke(26, 20 + bob + fsw * 0.75, 29, 25 + bob + fsw * 0.65, 0.6, 1);
      stroke(34, 24 + bob + fsw * 0.5, 37, 30 + bob + fsw * 0.45, 0.6, 1);
    }, 2);

    // 赤い羽根付き帽子
    layer(() => {
      // 後ろつば
      ellipse(76, 48 + bob, 44, 13.5, (x, y) => {
        const l = y < 48 + bob ? 0.52 : 0.22;
        return redTone(x, y, l);
      });
      // 山（クラウン）
      poly([
        [48, 47 + bob], [52, 22 + bob],
        [68, 15 + bob], [88, 18 + bob],
        [100, 32 + bob], [104, 48 + bob]
      ], (x, y) => {
        const l = clamp(0.84 - (x - 48) * 0.01 - (y - 15) * 0.012, 0.16, 0.95);
        return redTone(x, y, l);
      });
      // リボン帯
      poly([[49, 41 + bob], [103, 41 + bob], [104, 47 + bob], [48, 47 + bob]], 1);
      stroke(50, 43 + bob, 98, 43 + bob, 0.55, 2);
      // 帽子の光沢ハイライト
      curve([[57, 25 + bob], [66, 20 + bob], [79, 21 + bob]], 1.4, 2);
      // 正面つばの折り返し白ハイライト
      curve([[40, 46 + bob], [74, 52 + bob], [111, 46 + bob]], 1.0, 2);
      curve([[35, 49 + bob], [74, 56 + bob], [116, 49 + bob]], 0.9, 1);
    }, 2.4);

    // レイピアの輝きと魔導書の星
    const gPos = clamp(glint * 1.4, 0, 1);
    if (gPos > 0.08 && gPos < 0.92) {
      const sx = Math.round(121 + (138 + hdx * 0.3 - 121) * gPos);
      const sy = Math.round(81 + bob + (32 - 81) * gPos);
      drawStar(sx, sy, Math.round(4 + Math.sin(gPos * Math.PI) * 5));
    }
    const sp1 = Math.sin(ph * 2);
    if (sp1 > 0.15) drawStar(26, Math.round(76 + bob - sp1 * 6), Math.round(2 + sp1 * 4));
    const sp2 = Math.sin(ph * 2 + 2.2);
    if (sp2 > 0.25) drawStar(16, Math.round(72 + bob - sp2 * 4), Math.round(2 + sp2 * 3));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);
    render(f);
    for (let i = 0; i < DIM * DIM; i++) {
      const v = buf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return char_red_mage_mono;
},
function(){
const char_healer_cleric_mono = (() => {
  // 神官の僧侶　12fps・48コマ
  const DIM = 156;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = DIM;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(DIM, DIM);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(DIM * DIM);
  const lay = new Uint8Array(DIM * DIM);
  let x0b = DIM, y0b = DIM, x1b = 0, y1b = 0;

  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function bayer(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  function inkDot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x >= DIM - 3 || y >= DIM - 3 || !c) return;
    buf[y * DIM + x] = c;
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 5 || y < 5 || x >= DIM - 5 || y >= DIM - 5) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    lay[y * DIM + x] = v;
    if (x < x0b) x0b = x;
    if (x > x1b) x1b = x;
    if (y < y0b) y0b = y;
    if (y > y1b) y1b = y;
  }
  function layer(draw, edgeW = 2) {
    x0b = DIM; y0b = DIM; x1b = 0; y1b = 0;
    draw();
    if (x1b < x0b) return;
    const r = Math.ceil(edgeW), r2 = edgeW * edgeW + 0.35;
    for (let y = y0b; y <= y1b; y++) {
      const row = y * DIM;
      for (let x = x0b; x <= x1b; x++) {
        const idx = row + x, v = lay[idx];
        if (!v) continue;
        if (edgeW > 0 && !(lay[idx - 1] && lay[idx + 1] && lay[idx - DIM] && lay[idx + DIM])) {
          for (let dy = -r; dy <= r; dy++) {
            const ty = y + dy;
            if (ty < 3 || ty >= DIM - 3) continue;
            for (let dx = -r; dx <= r; dx++) {
              if (dx * dx + dy * dy > r2) continue;
              const tx = x + dx;
              if (tx >= 3 && tx < DIM - 3 && !lay[ty * DIM + tx]) buf[ty * DIM + tx] = 1;
            }
          }
        }
        buf[idx] = v;
      }
    }
    for (let y = y0b; y <= y1b; y++) lay.fill(0, y * DIM + x0b, y * DIM + x1b + 1);
  }
  function ellipse(cx, cy, rx, ry, col) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= Math.floor(cy + b); y++) {
      const v = (y - cy) / b;
      const sx = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - sx); x <= Math.floor(cx + sx); x++) put(x, y, col);
    }
  }
  function poly(pts, col) {
    let minY = 999, maxY = -999;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    for (let y = Math.ceil(minY - 0.1); y <= Math.floor(maxY + 0.1); y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const ax = pts[j][0], ay = pts[j][1], bx = pts[i][0], by = pts[i][1];
        if ((ay <= sy) !== (by <= sy)) xs.push(ax + (sy - ay) * (bx - ax) / (by - ay));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) put(x, y, col);
      }
    }
  }
  function stroke(x0, y0, x1, y1, r, col) {
    const dist = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= dist; i++) {
      const t = i / dist;
      const x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
      if (r <= 0.6) put(x, y, col);
      else ellipse(x, y, r, r, col);
    }
  }
  function curve(pts, r, col) {
    for (let i = 1; i < pts.length; i++) stroke(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, col);
  }
  function crossSpark(cx, cy, r) {
    const ri = Math.round(r);
    if (ri < 2) return;
    for (let d = -ri - 1; d <= ri + 1; d++) {
      inkDot(cx + d, cy - 1, 1); inkDot(cx + d, cy + 1, 1);
      inkDot(cx - 1, cy + d, 1); inkDot(cx + 1, cy + d, 1);
    }
    inkDot(cx - ri - 2, cy, 1); inkDot(cx + ri + 2, cy, 1);
    inkDot(cx, cy - ri - 2, 1); inkDot(cx, cy + ri + 2, 1);
    for (let d = -ri; d <= ri; d++) { inkDot(cx + d, cy, 2); inkDot(cx, cy + d, 2); }
    if (ri >= 4) {
      inkDot(cx - 1, cy - 1, 2); inkDot(cx + 1, cy - 1, 2);
      inkDot(cx - 1, cy + 1, 2); inkDot(cx + 1, cy + 1, 2);
    }
  }

  function goldTone(x, y, l) {
    const h = ((x + y) % 4 + 4) % 4 === 0;
    if (l > 0.78) return 2;
    if (l < 0.25) return 1;
    return (h && l < 0.58) || bayer(x, y) > l + 0.08 ? 1 : 2;
  }
  function whiteRobe(x, y, l) {
    if (l > 0.8) return 2;
    return bayer(x, y) < clamp(l, 0.35, 1) ? 2 : 1;
  }
  function hairTone(x, y, l) {
    const line = ((x * 2 - y) % 7 + 7) % 7 === 0 && l < 0.65;
    if (l > 0.78) return 2;
    return (line || bayer(x, y) > l + 0.14) ? 1 : 2;
  }

  function render(f) {
    const ph = (f / 48) * Math.PI * 2;
    const bob = Math.round(Math.sin(ph) * 2);
    const sway = Math.sin(ph - 0.5) * 2.5;
    const blink = (f >= 28 && f <= 30);

    // 聖なる後光（杖先の周りにふんわりリング）
    const pulseR = 23 + Math.sin(ph * 2) * 3.5;
    const sx = 114, sy = 45 + bob;
    for (let y = Math.floor(sy - pulseR - 2); y <= Math.ceil(sy + pulseR + 2); y++) {
      for (let x = Math.floor(sx - pulseR - 2); x <= Math.ceil(sx + pulseR + 2); x++) {
        const d = Math.hypot(x - sx, y - sy);
        if (Math.abs(d - pulseR) < 1.1 && ((Math.round(Math.atan2(y - sy, x - sx) * 8) + f) & 1) === 0) {
          inkDot(x, y, 1);
        }
      }
    }

    // ベール（肩の後ろへ流れる清らかな布）
    layer(() => {
      poly([
        [37, 46 + bob], [98, 46 + bob],
        [102 + sway * 0.5, 98 + bob], [90, 102 + bob],
        [44, 102 + bob], [31 - sway * 0.6, 98 + bob]
      ], (x, y) => {
        const l = clamp(0.92 - (x - 36) * 0.005 - (y - 46) * 0.006, 0.45, 0.98);
        return whiteRobe(x, y, l);
      });
      curve([[38, 60 + bob], [36 - sway * 0.4, 92 + bob]], 0.7, 1);
      curve([[95, 60 + bob], [97 + sway * 0.3, 92 + bob]], 0.7, 1);
    }, 2.2);

    // 靴
    layer(() => {
      ellipse(55, 137, 10.5, 6.2, (x, y) => y < 135 ? (bayer(x, y) < 0.7 ? 2 : 1) : 1);
      ellipse(81, 137, 10.5, 6.2, (x, y) => y < 135 ? (bayer(x, y) < 0.62 ? 2 : 1) : 1);
    }, 2);

    // 白い神官服（スカート・胴体）
    layer(() => {
      poly([
        [45, 83 + bob], [91, 83 + bob],
        [99 + sway * 0.3, 131 + bob * 0.4],
        [82, 135 + bob * 0.3], [68, 136 + bob * 0.3],
        [52, 135 + bob * 0.3], [38 - sway * 0.3, 131 + bob * 0.4]
      ], (x, y) => {
        const pleat = Math.sin((x - 68) * 0.25) * 0.14;
        const l = clamp(0.96 - (x - 42) * 0.004 - (y - 83) * 0.004 + pleat, 0.5, 1.0);
        return whiteRobe(x, y, l);
      });
      // 金の裾ラインと紋様
      poly([[39 - sway * 0.3, 122 + bob * 0.4], [98 + sway * 0.3, 122 + bob * 0.4], [99 + sway * 0.3, 131 + bob * 0.4], [38 - sway * 0.3, 131 + bob * 0.4]], (x, y) =>
        goldTone(x, y, clamp(0.75 - Math.abs(x - 68) * 0.008, 0.25, 0.85)));
      stroke(40 - sway * 0.2, 122 + bob * 0.4, 97 + sway * 0.2, 122 + bob * 0.4, 0.8, 1);
      // 中央の金色ストラ（垂れ布）
      poly([[61, 85 + bob], [76, 85 + bob], [78, 133 + bob * 0.3], [59, 133 + bob * 0.3]], (x, y) =>
        goldTone(x, y, clamp(0.84 - (x - 60) * 0.015 - (y - 85) * 0.005, 0.3, 0.92)));
      stroke(61, 86 + bob, 59, 132 + bob * 0.3, 0.7, 1);
      stroke(76, 86 + bob, 78, 132 + bob * 0.3, 0.7, 1);
      // ストラの十字装飾
      stroke(68.5, 96 + bob, 68.5, 108 + bob, 1.3, 2);
      stroke(64, 101 + bob, 73, 101 + bob, 1.3, 2);
      stroke(68.5, 96 + bob, 68.5, 108 + bob, 0.5, 1);
      stroke(64, 101 + bob, 73, 101 + bob, 0.5, 1);
      // 肩ケープ（金縁付き）
      poly([[40, 84 + bob], [97, 84 + bob], [100, 96 + bob], [68.5, 102 + bob], [37, 96 + bob]], (x, y) =>
        whiteRobe(x, y, clamp(0.95 - (y - 84) * 0.02, 0.58, 1.0)));
      curve([[38, 94 + bob], [68.5, 100 + bob], [99, 94 + bob]], 1.4, (x, y) => goldTone(x, y, 0.52));
      curve([[38, 92 + bob], [68.5, 98 + bob], [99, 92 + bob]], 0.5, 1);
      // 襟の留め具ブローチ
      ellipse(68.5, 86 + bob, 4.5, 4.0, (x, y) => goldTone(x, y, 0.45));
      ellipse(68.5, 85.5 + bob, 1.8, 1.6, 2);
    }, 2.2);

    // 頭部と金髪ボブ（丸みあるやわらかなカール）
    layer(() => {
      // サイドのふんわり髪
      ellipse(45, 70 + bob, 8.5, 16.5, (x, y) =>
        hairTone(x, y, clamp(0.86 - (y - 54 - bob) * 0.011, 0.3, 0.94)));
      ellipse(92, 70 + bob, 8.5, 16.5, (x, y) =>
        hairTone(x, y, clamp(0.78 - (y - 54 - bob) * 0.011, 0.24, 0.88)));
      // 顔
      ellipse(69, 65 + bob, 20.5, 18.5, (x, y) => {
        const u = (x - 69) / 20.5, v = (y - (65 + bob)) / 18.5;
        return bayer(x, y) < (v < -0.25 ? 0.65 : (u * u + v * v > 0.78 ? 0.78 : 1.0)) ? 2 : 1;
      });
      // ふんわり前髪
      poly([
        [45, 46 + bob], [93, 46 + bob], [93, 58 + bob],
        [84, 53 + bob], [77, 60 + bob], [69, 53 + bob],
        [61, 60 + bob], [54, 53 + bob], [46, 59 + bob]
      ], (x, y) => hairTone(x, y, clamp(0.88 - (y - 46) * 0.016, 0.34, 0.96)));
      // 優しい目
      if (blink) {
        curve([[56, 67 + bob], [61, 64.5 + bob], [65, 67 + bob]], 1.0, 1);
        curve([[73, 67 + bob], [77, 64.5 + bob], [82, 67 + bob]], 1.0, 1);
      } else {
        for (const ex of [60, 78]) {
          ellipse(ex, 67 + bob, 4.1, 4.8, 1);
          ellipse(ex - 0.9, 65.2 + bob, 1.8, 2.0, 2);
          put(ex + 1.4, 69 + bob, 2);
          curve([[ex - 4.8, 63 + bob], [ex, 61.5 + bob], [ex + 4.8, 63 + bob]], 0.75, 1);
        }
      }
      // 頬の淡い点描
      for (const cx of [52, 85]) {
        put(cx, 72 + bob, 1); put(cx + 2, 73 + bob, 1); put(cx - 1, 74 + bob, 1);
      }
      // 穏やかな微笑み
      curve([[65, 75 + bob], [69, 77.5 + bob], [73, 75 + bob]], 0.85, 1);
    }, 2.2);

    // 神官帽（白いミトラ風帽子＋金十字）
    layer(() => {
      poly([
        [43, 47 + bob], [43, 30 + bob],
        [68.5, 15 + bob], [94, 30 + bob], [94, 47 + bob]
      ], (x, y) => whiteRobe(x, y, clamp(0.98 - (x - 43) * 0.004 - (y - 15) * 0.005, 0.62, 1.0)));
      // 金縁バンド
      poly([[42, 42 + bob], [95, 42 + bob], [95, 48 + bob], [42, 48 + bob]], (x, y) =>
        goldTone(x, y, clamp(0.75 - Math.abs(x - 68.5) * 0.007, 0.25, 0.85)));
      stroke(42, 42 + bob, 95, 42 + bob, 0.7, 1);
      // 帽子の紋章（十字）
      stroke(68.5, 25 + bob, 68.5, 39 + bob, 2.0, (x, y) => goldTone(x, y, 0.42));
      stroke(62.5, 32 + bob, 74.5, 32 + bob, 2.0, (x, y) => goldTone(x, y, 0.42));
      stroke(68.5, 25 + bob, 68.5, 39 + bob, 0.6, 2);
      stroke(62.5, 32 + bob, 74.5, 32 + bob, 0.6, 2);
      // 宝石風飾り
      ellipse(68.5, 45 + bob, 2.4, 2.2, 2);
    }, 2.3);

    // 十字杖（右側にまっすぐ掲げる）
    layer(() => {
      // 杖本体
      stroke(114, 62 + bob, 114, 141, 2.7, (x, y) => goldTone(x, y, x < 114 ? 0.82 : 0.34));
      stroke(113, 62 + bob, 113, 140, 0.55, 2);
      // 杖の輪飾り
      ellipse(114, 64 + bob, 6.2, 4.0, (x, y) => goldTone(x, y, 0.5));
      // 輝く十字ヘッド
      poly([[109, 25 + bob], [119, 25 + bob], [119, 63 + bob], [109, 63 + bob]], (x, y) =>
        goldTone(x, y, clamp(0.95 - Math.abs(x - 114) * 0.06, 0.45, 1.0)));
      poly([[98, 39 + bob], [130, 39 + bob], [130, 49 + bob], [98, 49 + bob]], (x, y) =>
        goldTone(x, y, clamp(0.95 - Math.abs(y - (44 + bob)) * 0.07, 0.45, 1.0)));
      // 中央の聖石（白く輝く菱形）
      poly([[114, 37 + bob], [120, 44 + bob], [114, 51 + bob], [108, 44 + bob]], 2);
      poly([[114, 40 + bob], [117, 44 + bob], [114, 48 + bob], [111, 44 + bob]], (x, y) =>
        bayer(x, y) < 0.72 ? 2 : 1);
      // 十字の細い白ハイライト
      stroke(112, 27 + bob, 112, 37 + bob, 0.8, 2);
      stroke(100, 42 + bob, 108, 42 + bob, 0.8, 2);
    }, 2.1);

    // 杖をそっと添える両手と袖
    layer(() => {
      curve([[93, 91 + bob], [104, 97 + bob], [113, 94 + bob]], 5.2, (x, y) => whiteRobe(x, y, 0.88));
      ellipse(113, 94 + bob, 4.6, 4.0, 2);
    }, 2);
    layer(() => {
      curve([[45, 91 + bob], [50, 102 + bob], [62, 102 + bob]], 5.0, (x, y) => whiteRobe(x, y, 0.92));
      ellipse(64, 102 + bob, 4.6, 4.0, 2);
    }, 2);

    // ふわりと浮かぶ回復の光粒（十字スパークル）
    const s1 = Math.sin(ph * 2);
    if (s1 > -0.1) crossSpark(131, Math.round(28 + bob - s1 * 5), Math.round(3 + s1 * 4));
    const s2 = Math.sin(ph * 2 + 2.1);
    if (s2 > 0.05) crossSpark(96, Math.round(24 + bob - s2 * 4), Math.round(2 + s2 * 4));
    const s3 = Math.sin(ph * 2 + 4.1);
    if (s3 > 0.1) crossSpark(135, Math.round(62 + bob - s3 * 5), Math.round(2 + s3 * 3));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);
    render(f);
    for (let i = 0; i < DIM * DIM; i++) {
      const v = buf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return char_healer_cleric_mono;
},
function(){
const char_viking_warrior_mono = (() => {
  // 戦斧の戦士　12fps・48コマ
  const DIM = 156;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = DIM;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(DIM, DIM);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(DIM * DIM);
  const lay = new Uint8Array(DIM * DIM);
  let x0b = DIM, y0b = DIM, x1b = 0, y1b = 0;

  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function bayer(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  function inkDot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x >= DIM - 3 || y >= DIM - 3 || !c) return;
    buf[y * DIM + x] = c;
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 5 || y < 5 || x >= DIM - 5 || y >= DIM - 5) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    lay[y * DIM + x] = v;
    if (x < x0b) x0b = x;
    if (x > x1b) x1b = x;
    if (y < y0b) y0b = y;
    if (y > y1b) y1b = y;
  }
  function layer(draw, edgeW = 2) {
    x0b = DIM; y0b = DIM; x1b = 0; y1b = 0;
    draw();
    if (x1b < x0b) return;
    const r = Math.ceil(edgeW), r2 = edgeW * edgeW + 0.35;
    for (let y = y0b; y <= y1b; y++) {
      const row = y * DIM;
      for (let x = x0b; x <= x1b; x++) {
        const idx = row + x, v = lay[idx];
        if (!v) continue;
        if (edgeW > 0 && !(lay[idx - 1] && lay[idx + 1] && lay[idx - DIM] && lay[idx + DIM])) {
          for (let dy = -r; dy <= r; dy++) {
            const ty = y + dy;
            if (ty < 3 || ty >= DIM - 3) continue;
            for (let dx = -r; dx <= r; dx++) {
              if (dx * dx + dy * dy > r2) continue;
              const tx = x + dx;
              if (tx >= 3 && tx < DIM - 3 && !lay[ty * DIM + tx]) buf[ty * DIM + tx] = 1;
            }
          }
        }
        buf[idx] = v;
      }
    }
    for (let y = y0b; y <= y1b; y++) lay.fill(0, y * DIM + x0b, y * DIM + x1b + 1);
  }
  function ellipse(cx, cy, rx, ry, col) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= Math.floor(cy + b); y++) {
      const v = (y - cy) / b;
      const sx = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - sx); x <= Math.floor(cx + sx); x++) put(x, y, col);
    }
  }
  function poly(pts, col) {
    let minY = 999, maxY = -999;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    for (let y = Math.ceil(minY - 0.1); y <= Math.floor(maxY + 0.1); y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const ax = pts[j][0], ay = pts[j][1], bx = pts[i][0], by = pts[i][1];
        if ((ay <= sy) !== (by <= sy)) xs.push(ax + (sy - ay) * (bx - ax) / (by - ay));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) put(x, y, col);
      }
    }
  }
  function stroke(x0, y0, x1, y1, r, col) {
    const dist = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= dist; i++) {
      const t = i / dist;
      const x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
      if (r <= 0.6) put(x, y, col);
      else ellipse(x, y, r, r, col);
    }
  }
  function curve(pts, r, col) {
    for (let i = 1; i < pts.length; i++) stroke(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, col);
  }
  function glintStar(cx, cy, r) {
    const ri = Math.round(r);
    if (ri < 2) return;
    for (let d = -ri - 1; d <= ri + 1; d++) {
      inkDot(cx + d, cy - 1, 1); inkDot(cx + d, cy + 1, 1);
      inkDot(cx - 1, cy + d, 1); inkDot(cx + 1, cy + d, 1);
    }
    for (let d = -ri; d <= ri; d++) { inkDot(cx + d, cy, 2); inkDot(cx, cy + d, 2); }
    inkDot(cx - 1, cy - 1, 2); inkDot(cx + 1, cy + 1, 2);
  }

  function ironTone(x, y, l) {
    const stripe = Math.sin((x + y * 0.7) * 0.28) * 0.14;
    const v = clamp(l + stripe, 0.1, 0.96);
    if (v > 0.8) return 2;
    if (v < 0.22) return 1;
    return bayer(x, y) < v ? 2 : 1;
  }
  function furTone(x, y, l) {
    const tuft = ((x + Math.floor(y / 3) * 2) % 6 + 6) % 6 === 0;
    if (tuft && l < 0.72) return 1;
    return bayer(x, y) < clamp(l, 0.25, 0.95) ? 2 : 1;
  }
  function leatherTone(x, y, l) {
    const h = ((x - y) % 5 + 5) % 5 === 0;
    if (l < 0.3) return 1;
    return (h || bayer(x, y) > l) ? 1 : 2;
  }
  function beardTone(x, y, l) {
    const s = ((x + Math.round(Math.sin(y * 0.18) * 3)) % 5 + 5) % 5 === 0;
    return (s || bayer(x, y) > l) ? 1 : 2;
  }

  function render(f) {
    const ph = (f / 48) * Math.PI * 2;
    const heave = Math.round(Math.sin(ph * 2) * 2.5);
    const bob = heave;
    const axeTilt = Math.sin(ph * 2 - 0.5) * 3.0;

    // 戦斧（背後に斜めに大きく担ぐ）
    layer(() => {
      // 木製柄
      stroke(102, 108 + bob, 125 + axeTilt * 0.4, 20 + bob * 0.6, 3.6, (x, y) => {
        const grain = (x + y) % 5 === 0;
        return grain ? 1 : (bayer(x, y) < 0.55 ? 2 : 1);
      });
      // 三日月状の巨大な両刃ヘッド（右上に力強く張り出す）
      poly([
        [108 + axeTilt * 0.3, 35 + bob * 0.6],
        [123 + axeTilt * 0.4, 25 + bob * 0.5],
        [136 + axeTilt * 0.4, 30 + bob * 0.5],
        [141 + axeTilt * 0.5, 47 + bob * 0.6],
        [136 + axeTilt * 0.4, 65 + bob * 0.7],
        [122 + axeTilt * 0.3, 68 + bob * 0.7],
        [108 + axeTilt * 0.3, 56 + bob * 0.7]
      ], (x, y) => {
        const edge = Math.hypot(x - (112 + axeTilt * 0.3), y - (46 + bob * 0.6));
        if (edge > 21) return 2; // 研ぎ澄まされた白刃
        return ironTone(x, y, clamp(0.68 - (x - 108) * 0.014, 0.2, 0.85));
      });
      // 刃先の境界線
      curve([
        [132 + axeTilt * 0.4, 28 + bob * 0.5],
        [134 + axeTilt * 0.5, 47 + bob * 0.6],
        [131 + axeTilt * 0.4, 65 + bob * 0.7]
      ], 0.9, 1);
      // 刃の欠け notches（戦士の味）
      poly([[139 + axeTilt * 0.5, 40 + bob * 0.6], [136 + axeTilt * 0.5, 42 + bob * 0.6], [139 + axeTilt * 0.5, 44 + bob * 0.6]], 1);
      // 金属の留め帯
      ellipse(121 + axeTilt * 0.3, 46 + bob * 0.6, 5.2, 10.5, 1);
      ellipse(120 + axeTilt * 0.3, 45 + bob * 0.6, 2.5, 6.0, 2);
      // 反対側の小さな背棘
      poly([
        [113 + axeTilt * 0.3, 39 + bob * 0.6],
        [101 + axeTilt * 0.3, 46 + bob * 0.6],
        [113 + axeTilt * 0.3, 53 + bob * 0.6]
      ], (x, y) => ironTone(x, y, 0.55));
    }, 2.4);

    // 脚と重厚ブーツ
    layer(() => {
      poly([[42, 114 + bob * 0.3], [61, 114 + bob * 0.3], [60, 128], [41, 128]], (x, y) => leatherTone(x, y, 0.38));
      poly([[75, 114 + bob * 0.3], [94, 114 + bob * 0.3], [95, 128], [76, 128]], (x, y) => leatherTone(x, y, 0.34));
    }, 2);
    layer(() => {
      poly([[37, 124], [61, 124], [61, 141], [35, 141], [35, 134]], (x, y) =>
        y < 130 ? furTone(x, y, 0.78) : (y > 137 ? 1 : leatherTone(x, y, 0.35)));
      stroke(37, 131, 60, 131, 0.9, 1);
      poly([[75, 124], [99, 124], [101, 134], [101, 141], [75, 141]], (x, y) =>
        y < 130 ? furTone(x, y, 0.72) : (y > 137 ? 1 : leatherTone(x, y, 0.32)));
      stroke(76, 131, 99, 131, 0.9, 1);
    }, 2.2);

    // がっしりした胴体・革のベスト・キルト
    layer(() => {
      poly([
        [36, 80 + bob], [100, 80 + bob],
        [104, 120 + bob * 0.4], [32, 120 + bob * 0.4]
      ], (x, y) => {
        const l = clamp(0.66 - (x - 36) * 0.008 - (y - 80) * 0.005, 0.16, 0.78);
        return leatherTone(x, y, l);
      });
      // 胸元のクロス革ベルト
      stroke(44, 83 + bob, 90, 108 + bob, 3.0, 1);
      stroke(90, 83 + bob, 44, 108 + bob, 3.0, 1);
      stroke(45, 82 + bob, 88, 106 + bob, 0.55, 2);
      // 腰のぶ厚いベルトと金属バックル
      poly([[34, 102 + bob * 0.6], [102, 102 + bob * 0.6], [102, 111 + bob * 0.6], [34, 111 + bob * 0.6]], 1);
      ellipse(68, 106.5 + bob * 0.6, 8.5, 6.2, (x, y) => ironTone(x, y, 0.76));
      ellipse(68, 106.5 + bob * 0.6, 4.0, 2.8, 1);
      put(66, 104.5 + bob * 0.6, 2);
      // 裾の毛皮トリム
      for (let i = 0; i < 6; i++) {
        ellipse(39 + i * 11.5, 118 + bob * 0.4, 7.5, 5.0, (x, y) => furTone(x, y, 0.8));
      }
    }, 2.4);

    // 左腕（画面左、腰に構える）
    layer(() => {
      curve([[35, 84 + bob], [25, 97 + bob], [31, 109 + bob]], 6.8, (x, y) =>
        bayer(x, y) < clamp(0.88 - (y - 84) * 0.009, 0.42, 0.96) ? 2 : 1);
      // リストバンド
      ellipse(28, 105 + bob, 7.0, 4.2, (x, y) => leatherTone(x, y, 0.3));
      // 握りこぶし
      ellipse(32, 111 + bob, 6.5, 5.8, 2);
      stroke(29, 111 + bob, 35, 111 + bob, 0.6, 1);
    }, 2.2);

    // 右腕（戦斧の柄を力強く握る）
    layer(() => {
      curve([[100, 84 + bob], [112, 93 + bob], [107, 102 + bob]], 6.8, (x, y) =>
        bayer(x, y) < clamp(0.82 - (x - 100) * 0.015, 0.38, 0.92) ? 2 : 1);
      ellipse(107, 101 + bob, 7.5, 6.2, 2);
      stroke(102, 99 + bob, 111, 99 + bob, 0.7, 1);
      stroke(102, 102 + bob, 111, 102 + bob, 0.7, 1);
    }, 2.2);

    // 毛皮の巨大な肩当て（両肩）
    layer(() => {
      const puffsL = [[29, 80 + bob, 10], [38, 76 + bob, 12], [49, 78 + bob, 10], [26, 86 + bob, 7]];
      const puffsR = [[87, 78 + bob, 10], [98, 76 + bob, 12], [108, 80 + bob, 10], [110, 86 + bob, 7]];
      for (const [cx, cy, r] of puffsL.concat(puffsR)) {
        ellipse(cx, cy, r, r * 0.76, (x, y) => furTone(x, y, clamp(0.88 - (y - 72 - bob) * 0.025, 0.34, 0.96)));
      }
    }, 2.2);

    // 顔と豪快なひげ
    layer(() => {
      ellipse(68, 56 + bob, 22, 18, (x, y) => bayer(x, y) < (y < 48 + bob ? 0.65 : 0.96) ? 2 : 1);
      // 凛々しい太眉・目
      for (const ex of [57, 79]) {
        ellipse(ex, 55 + bob, 3.8, 4.4, 1);
        put(ex - 1, 53.5 + bob, 2);
      }
      poly([[50, 48 + bob], [63, 50 + bob], [62, 53 + bob], [50, 51 + bob]], 1);
      poly([[73, 50 + bob], [86, 48 + bob], [86, 51 + bob], [74, 53 + bob]], 1);
      // 立派な鼻
      ellipse(68, 60 + bob, 4.8, 3.5, (x, y) => bayer(x, y) < (y < 60 + bob ? 0.95 : 0.55) ? 2 : 1);
      // 豪快なフサフサひげ
      poly([
        [43, 56 + bob], [53, 62 + bob], [83, 62 + bob], [93, 56 + bob],
        [96, 74 + bob], [87, 88 + bob], [76, 94 + bob], [68, 96 + bob],
        [60, 94 + bob], [49, 88 + bob], [40, 74 + bob]
      ], (x, y) => beardTone(x, y, clamp(0.82 - (y - 56 - bob) * 0.015, 0.2, 0.88)));
      // 豪快な笑顔（ひげの隙間）
      poly([[59, 67 + bob], [77, 67 + bob], [74, 73 + bob], [62, 73 + bob]], 1);
      stroke(61, 68.5 + bob, 75, 68.5 + bob, 1.0, 2);
      // 口ひげカール
      curve([[48, 65 + bob], [58, 62 + bob], [68, 66 + bob]], 2.2, (x, y) => beardTone(x, y, 0.72));
      curve([[88, 65 + bob], [78, 62 + bob], [68, 66 + bob]], 2.2, (x, y) => beardTone(x, y, 0.68));
      // 三つ編みひげのリング
      ellipse(68, 90 + bob, 4.8, 3.0, (x, y) => ironTone(x, y, 0.75));
    }, 2.3);

    // 角付きバイキング兜
    layer(() => {
      // 左右の大きな角
      poly([[42, 41 + bob], [26, 33 + bob], [19, 17 + bob], [28, 22 + bob], [38, 29 + bob], [46, 31 + bob]], (x, y) =>
        bayer(x, y) < clamp(0.95 - (y - 17 - bob) * 0.018, 0.4, 1.0) ? 2 : 1);
      poly([[94, 41 + bob], [110, 33 + bob], [117, 17 + bob], [108, 22 + bob], [98, 29 + bob], [90, 31 + bob]], (x, y) =>
        bayer(x, y) < clamp(0.9 - (y - 17 - bob) * 0.018, 0.35, 0.96) ? 2 : 1);
      // 角の筋リング
      stroke(35, 29 + bob, 31, 35 + bob, 0.7, 1);
      stroke(29, 24 + bob, 25, 30 + bob, 0.7, 1);
      stroke(101, 29 + bob, 105, 35 + bob, 0.7, 1);
      stroke(107, 24 + bob, 111, 30 + bob, 0.7, 1);
      // 鉄のドーム
      poly([
        [40, 47 + bob], [42, 30 + bob], [55, 19 + bob],
        [68, 16 + bob], [81, 19 + bob], [94, 30 + bob], [96, 47 + bob]
      ], (x, y) => ironTone(x, y, clamp(0.84 - (x - 40) * 0.009 - (y - 16 - bob) * 0.012, 0.22, 0.95)));
      // 縦のリブ・額バンド・鼻当て
      poly([[64, 17 + bob], [72, 17 + bob], [72, 54 + bob], [64, 54 + bob]], (x, y) => ironTone(x, y, 0.72));
      poly([[39, 41 + bob], [97, 41 + bob], [97, 48 + bob], [39, 48 + bob]], (x, y) => ironTone(x, y, 0.56));
      for (const rx of [45, 55, 81, 91]) {
        ellipse(rx, 44.5 + bob, 1.5, 1.5, 2);
      }
      stroke(48, 28 + bob, 57, 22 + bob, 1.2, 2);
    }, 2.4);

    // 戦斧のきらりスパークル
    const g = Math.sin(ph * 2 + 0.8);
    if (g > 0.35) glintStar(Math.round(138 + axeTilt * 0.5), Math.round(35 + bob * 0.5), Math.round(3 + g * 5));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);
    render(f);
    for (let i = 0; i < DIM * DIM; i++) {
      const v = buf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return char_viking_warrior_mono;
},
function(){
const char_samurai_ronin_mono = (() => {
  // 浪人侍　12fps・48コマ
  const DIM = 156;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = DIM;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(DIM, DIM);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(DIM * DIM);
  const lay = new Uint8Array(DIM * DIM);
  let x0b = DIM, y0b = DIM, x1b = 0, y1b = 0;

  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function bayer(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  function inkDot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x >= DIM - 3 || y >= DIM - 3 || !c) return;
    buf[y * DIM + x] = c;
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 5 || y < 5 || x >= DIM - 5 || y >= DIM - 5) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    lay[y * DIM + x] = v;
    if (x < x0b) x0b = x;
    if (x > x1b) x1b = x;
    if (y < y0b) y0b = y;
    if (y > y1b) y1b = y;
  }
  function layer(draw, edgeW = 2) {
    x0b = DIM; y0b = DIM; x1b = 0; y1b = 0;
    draw();
    if (x1b < x0b) return;
    const r = Math.ceil(edgeW), r2 = edgeW * edgeW + 0.35;
    for (let y = y0b; y <= y1b; y++) {
      const row = y * DIM;
      for (let x = x0b; x <= x1b; x++) {
        const idx = row + x, v = lay[idx];
        if (!v) continue;
        if (edgeW > 0 && !(lay[idx - 1] && lay[idx + 1] && lay[idx - DIM] && lay[idx + DIM])) {
          for (let dy = -r; dy <= r; dy++) {
            const ty = y + dy;
            if (ty < 3 || ty >= DIM - 3) continue;
            for (let dx = -r; dx <= r; dx++) {
              if (dx * dx + dy * dy > r2) continue;
              const tx = x + dx;
              if (tx >= 3 && tx < DIM - 3 && !lay[ty * DIM + tx]) buf[ty * DIM + tx] = 1;
            }
          }
        }
        buf[idx] = v;
      }
    }
    for (let y = y0b; y <= y1b; y++) lay.fill(0, y * DIM + x0b, y * DIM + x1b + 1);
  }
  function ellipse(cx, cy, rx, ry, col) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= Math.floor(cy + b); y++) {
      const v = (y - cy) / b;
      const sx = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - sx); x <= Math.floor(cx + sx); x++) put(x, y, col);
    }
  }
  function poly(pts, col) {
    let minY = 999, maxY = -999;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    for (let y = Math.ceil(minY - 0.1); y <= Math.floor(maxY + 0.1); y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const ax = pts[j][0], ay = pts[j][1], bx = pts[i][0], by = pts[i][1];
        if ((ay <= sy) !== (by <= sy)) xs.push(ax + (sy - ay) * (bx - ax) / (by - ay));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) put(x, y, col);
      }
    }
  }
  function stroke(x0, y0, x1, y1, r, col) {
    const dist = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= dist; i++) {
      const t = i / dist;
      const x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
      if (r <= 0.6) put(x, y, col);
      else ellipse(x, y, r, r, col);
    }
  }
  function curve(pts, r, col) {
    for (let i = 1; i < pts.length; i++) stroke(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, col);
  }
  function glintStar(cx, cy, r) {
    const ri = Math.round(r);
    if (ri < 2) return;
    for (let d = -ri - 1; d <= ri + 1; d++) {
      inkDot(cx + d, cy - 1, 1); inkDot(cx + d, cy + 1, 1);
      inkDot(cx - 1, cy + d, 1); inkDot(cx + 1, cy + d, 1);
    }
    for (let d = -ri; d <= ri; d++) { inkDot(cx + d, cy, 2); inkDot(cx, cy + d, 2); }
  }

  function indigoTone(x, y, l) {
    const h1 = ((x + y) % 5 + 5) % 5 === 0;
    const h2 = ((x - y) % 5 + 5) % 5 === 0;
    if (l > 0.85) return 2;
    if (l < 0.16) return 1;
    if (l < 0.42) return (h1 || h2 || bayer(x, y) > l + 0.1) ? 1 : 2;
    return (h1 || bayer(x, y) > l) ? 1 : 2;
  }
  function hakamaTone(x, y, l) {
    if (l > 0.82) return 2;
    if (l < 0.14) return 1;
    const vline = ((x) % 4 + 4) % 4 === 0;
    return (bayer(x, y) < l && !vline) ? 2 : 1;
  }
  function bambooTone(x, y, cx, cy) {
    const dx = x - cx, dy = (y - cy) * 2.1;
    const r = Math.hypot(dx, dy);
    const ang = Math.atan2(dy, dx);
    const rib = Math.abs(Math.sin(ang * 14)) < 0.16;
    const ring = (Math.floor(r / 7) & 1) === 0;
    const l = clamp(0.92 - (x - 24) * 0.0055 + (ring ? 0.08 : -0.1), 0.25, 0.98);
    if (rib && r > 6) return 1;
    return bayer(x, y) < l ? 2 : 1;
  }

  function render(f) {
    const ph = (f / 48) * Math.PI * 2;
    const bob = Math.round(Math.sin(ph) * 1.5);
    const wind = Math.sin(ph - 0.4);
    const ws = wind * 5.0;

    // 刀の鞘（腰の後ろに斜めへ伸びる）
    layer(() => {
      curve([[48, 97 + bob], [104, 102 + bob], [126, 94 + bob]], 3.6, (x, y) =>
        y < 97 + bob ? 2 : 1);
      stroke(106, 100 + bob, 124, 93 + bob, 0.8, 2);
      // 鞘の鐺（こじり）白ハイライト
      ellipse(126, 94 + bob, 2.2, 2.2, 2);
    }, 2);

    // 白足袋と草鞋（わらじ）
    layer(() => {
      ellipse(58, 137, 10.5, 5.2, (x, y) => y < 138 ? 2 : 1);
      stroke(52, 135, 62, 138, 0.9, 1);
      ellipse(98, 137, 10.5, 5.2, (x, y) => y < 138 ? 2 : 1);
      stroke(92, 135, 102, 138, 0.9, 1);
    }, 2);

    // 風になびく袴（濃紺・深いプリーツと白の立体ハイライト）
    layer(() => {
      poly([
        [52, 92 + bob], [102, 92 + bob],
        [114 + ws * 0.7, 133 + bob * 0.3],
        [89 + ws * 0.3, 136 + bob * 0.2],
        [77, 118 + bob * 0.3],
        [66 - ws * 0.2, 136 + bob * 0.2],
        [41 - ws * 0.5, 133 + bob * 0.3]
      ], (x, y) => {
        const pleat = Math.sin((x - 77) * 0.32) * 0.24;
        const l = clamp(0.46 - (x - 50) * 0.005 + pleat, 0.06, 0.88);
        return hakamaTone(x, y, l);
      });
      // くっきりした白のひだハイライト線
      curve([[61, 95 + bob], [50 - ws * 0.3, 130 + bob * 0.3]], 1.0, 2);
      curve([[71, 95 + bob], [66 - ws * 0.15, 131 + bob * 0.2]], 0.9, 2);
      curve([[85, 95 + bob], [91 + ws * 0.25, 131 + bob * 0.2]], 0.9, 2);
      curve([[95, 95 + bob], [107 + ws * 0.5, 130 + bob * 0.3]], 0.7, 2);
    }, 2.4);

    // 紺の着物と袖（風になびく）
    layer(() => {
      poly([
        [54, 68 + bob], [100, 68 + bob],
        [115 + ws * 0.5, 94 + bob], [101 + ws * 0.4, 98 + bob],
        [53, 96 + bob], [39 - ws * 0.4, 94 + bob]
      ], (x, y) => {
        const l = clamp(0.62 - (x - 42) * 0.007 - (y - 68 - bob) * 0.01, 0.14, 0.84);
        return indigoTone(x, y, l);
      });
      // 白い襦袢（じゅばん）と着物の打ち合わせ
      poly([[66, 68 + bob], [88, 68 + bob], [77, 87 + bob]], 2);
      stroke(66, 68 + bob, 79, 90 + bob, 2.2, 2);
      stroke(88, 68 + bob, 75, 86 + bob, 2.2, 2);
      stroke(66, 68 + bob, 79, 90 + bob, 0.65, 1);
      // 胸元の小さな白家紋（丸に二引き）
      ellipse(91, 78 + bob, 3.6, 3.6, 2);
      stroke(88.5, 77 + bob, 93.5, 77 + bob, 0.5, 1);
      stroke(88.5, 79.2 + bob, 93.5, 79.2 + bob, 0.5, 1);
      // 帯（幅広・濃インク）
      poly([[52, 88 + bob], [102, 88 + bob], [103, 96 + bob], [51, 96 + bob]], 1);
      stroke(54, 91 + bob, 100, 91 + bob, 0.65, 2);
      // 風になびく帯ひも
      curve([[76, 94 + bob], [70 - ws * 0.6, 106 + bob], [66 - ws, 114 + bob]], 1.4, 2);
      curve([[78, 94 + bob], [82 - ws * 0.3, 107 + bob], [80 - ws * 0.7, 115 + bob]], 1.4, 2);
    }, 2.4);

    // 頭部（陣笠の影に浮かぶ渋い目元と顎）
    layer(() => {
      ellipse(77, 57 + bob, 18.5, 14.5, (x, y) => {
        if (y < 57 + bob) return bayer(x, y) < 0.25 ? 2 : 1; // 深い笠の影
        return bayer(x, y) < 0.94 ? 2 : 1;
      });
      // 笠の影から鋭く光る目
      stroke(66, 56 + bob, 72, 56.5 + bob, 1.0, 2);
      put(69, 56.5 + bob, 1);
      stroke(82, 56.5 + bob, 88, 56 + bob, 1.0, 2);
      put(85, 56.5 + bob, 1);
      // 引き締まった口元と頬の筋
      stroke(73, 64 + bob, 82, 63.5 + bob, 0.85, 1);
    }, 2);

    // 刀の柄・鍔・手（手前に堂々と構える）
    layer(() => {
      // 右手（柄を握る）
      ellipse(57, 94 + bob, 5.5, 4.8, 2);
      // 鍔（丸型、白光沢）
      ellipse(67, 97 + bob, 4.5, 8.2, (x, y) => bayer(x, y) < 0.72 ? 2 : 1);
      ellipse(67, 97 + bob, 2.0, 4.8, 1);
      // 菱巻き（柄糸）
      poly([[42, 92 + bob], [65, 93 + bob], [65, 100 + bob], [42, 99 + bob]], 2);
      for (let i = 0; i < 4; i++) {
        const px = 45 + i * 5.2;
        poly([[px, 95.5 + bob], [px + 2.4, 93 + bob], [px + 4.8, 95.5 + bob], [px + 2.4, 98.5 + bob]], 1);
      }
    }, 2.1);

    // 大きく風格ある編笠（陣笠）
    layer(() => {
      poly([
        [15, 49 + bob], [38, 36 + bob], [77, 17 + bob],
        [116, 36 + bob], [139, 49 + bob],
        [108, 56 + bob], [77, 58 + bob], [46, 56 + bob]
      ], (x, y) => bambooTone(x, y, 77, 18 + bob));
      // 笠の立体ハイライト弧
      curve([[20, 49 + bob], [77, 55 + bob], [134, 49 + bob]], 1.0, 1);
      curve([[26, 46 + bob], [77, 52 + bob], [128, 46 + bob]], 0.7, 2);
      // 笠のてっぺん飾り
      ellipse(77, 19 + bob, 6.2, 3.0, 1);
      ellipse(76, 18 + bob, 2.8, 1.2, 2);
    }, 2.5);

    // 風の気配（細い白縁インク線）
    const wf = ((f % 48) / 48);
    for (let i = 0; i < 2; i++) {
      const t = (wf + i * 0.5) % 1;
      const sx = Math.round(138 - t * 112);
      const sy = Math.round(74 + i * 44 + Math.sin(t * Math.PI * 2) * 3);
      if (sx > 18 && sx < 138) {
        const len = 10 + Math.round(Math.sin(t * Math.PI) * 14);
        for (let k = 0; k < len; k++) {
          inkDot(sx + k, sy - 1, 2);
          inkDot(sx + k, sy, 1);
        }
      }
    }

    // 鍔のきりっと光る一瞬
    const gp = Math.sin(ph * 2 + 1.2);
    if (gp > 0.45) glintStar(68, 92 + bob, Math.round(2 + gp * 5));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);
    render(f);
    for (let i = 0; i < DIM * DIM; i++) {
      const v = buf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return char_samurai_ronin_mono;
},
function(){
const char_witch_apprentice_mono = (() => {
  // 見習い魔女　12fps・48コマ
  const DIM = 156;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = DIM;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(DIM, DIM);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(DIM * DIM);
  const lay = new Uint8Array(DIM * DIM);
  let x0b = DIM, y0b = DIM, x1b = 0, y1b = 0;

  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function bayer(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  function inkDot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x >= DIM - 3 || y >= DIM - 3 || !c) return;
    buf[y * DIM + x] = c;
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 5 || y < 5 || x >= DIM - 5 || y >= DIM - 5) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    lay[y * DIM + x] = v;
    if (x < x0b) x0b = x;
    if (x > x1b) x1b = x;
    if (y < y0b) y0b = y;
    if (y > y1b) y1b = y;
  }
  function layer(draw, edgeW = 2) {
    x0b = DIM; y0b = DIM; x1b = 0; y1b = 0;
    draw();
    if (x1b < x0b) return;
    const r = Math.ceil(edgeW), r2 = edgeW * edgeW + 0.35;
    for (let y = y0b; y <= y1b; y++) {
      const row = y * DIM;
      for (let x = x0b; x <= x1b; x++) {
        const idx = row + x, v = lay[idx];
        if (!v) continue;
        if (edgeW > 0 && !(lay[idx - 1] && lay[idx + 1] && lay[idx - DIM] && lay[idx + DIM])) {
          for (let dy = -r; dy <= r; dy++) {
            const ty = y + dy;
            if (ty < 3 || ty >= DIM - 3) continue;
            for (let dx = -r; dx <= r; dx++) {
              if (dx * dx + dy * dy > r2) continue;
              const tx = x + dx;
              if (tx >= 3 && tx < DIM - 3 && !lay[ty * DIM + tx]) buf[ty * DIM + tx] = 1;
            }
          }
        }
        buf[idx] = v;
      }
    }
    for (let y = y0b; y <= y1b; y++) lay.fill(0, y * DIM + x0b, y * DIM + x1b + 1);
  }
  function ellipse(cx, cy, rx, ry, col) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= Math.floor(cy + b); y++) {
      const v = (y - cy) / b;
      const sx = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - sx); x <= Math.floor(cx + sx); x++) put(x, y, col);
    }
  }
  function poly(pts, col) {
    let minY = 999, maxY = -999;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    for (let y = Math.ceil(minY - 0.1); y <= Math.floor(maxY + 0.1); y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const ax = pts[j][0], ay = pts[j][1], bx = pts[i][0], by = pts[i][1];
        if ((ay <= sy) !== (by <= sy)) xs.push(ax + (sy - ay) * (bx - ax) / (by - ay));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) put(x, y, col);
      }
    }
  }
  function stroke(x0, y0, x1, y1, r, col) {
    const dist = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= dist; i++) {
      const t = i / dist;
      const x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
      if (r <= 0.6) put(x, y, col);
      else ellipse(x, y, r, r, col);
    }
  }
  function curve(pts, r, col) {
    for (let i = 1; i < pts.length; i++) stroke(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, col);
  }
  function starPop(cx, cy, r) {
    const ri = Math.round(r);
    if (ri < 2) return;
    for (let d = -ri - 1; d <= ri + 1; d++) {
      inkDot(cx + d, cy - 1, 1); inkDot(cx + d, cy + 1, 1);
      inkDot(cx - 1, cy + d, 1); inkDot(cx + 1, cy + d, 1);
    }
    inkDot(cx - ri - 2, cy, 1); inkDot(cx + ri + 2, cy, 1);
    inkDot(cx, cy - ri - 2, 1); inkDot(cx, cy + ri + 2, 1);
    for (let d = -ri; d <= ri; d++) { inkDot(cx + d, cy, 2); inkDot(cx, cy + d, 2); }
    if (ri >= 4) {
      inkDot(cx - 1, cy - 1, 2); inkDot(cx + 1, cy - 1, 2);
      inkDot(cx - 1, cy + 1, 2); inkDot(cx + 1, cy + 1, 2);
    }
  }

  function cloakTone(x, y, l) {
    if (l > 0.85) return 2;
    if (l < 0.14) return 1;
    const sp = ((x + y) % 6 + 6) % 6 === 0;
    return (bayer(x, y) < (l - 0.15) || (l > 0.52 && !sp)) ? 2 : 1;
  }
  function purpleTone(x, y, l) {
    const h = ((x - y) % 5 + 5) % 5 === 0;
    if (l > 0.82) return 2;
    if (l < 0.2) return 1;
    return (h && l < 0.6) || bayer(x, y) > l + 0.06 ? 1 : 2;
  }
  function strawTone(x, y, ox, oy) {
    const dx = x - ox, dy = y - oy;
    const ang = Math.atan2(dy, dx);
    const lines = Math.abs(Math.sin(ang * 16)) < 0.24;
    return lines ? 1 : (bayer(x, y) < 0.82 ? 2 : 1);
  }

  function render(f) {
    const ph = (f / 48) * Math.PI * 2;
    const bob = Math.round(Math.sin(ph) * 5.0);
    const sway = Math.sin(ph - 0.8) * 4.5;
    const blink = (f >= 18 && f <= 20);

    // 魔法のほうき（背後に斜めに抱える）
    layer(() => {
      // 穂先（画面左下に広がるわらの束）
      poly([
        [45, 108 + bob], [22, 102 + bob + sway * 0.4],
        [15, 118 + bob + sway * 0.5], [22, 130 + bob + sway * 0.5],
        [40, 127 + bob + sway * 0.2], [49, 114 + bob]
      ], (x, y) => strawTone(x, y, 54, 109 + bob));
      // 縛りひも（2重バンド）
      stroke(44, 105 + bob, 50, 119 + bob, 2.2, 1);
      stroke(42, 106 + bob, 47, 118 + bob, 0.55, 2);
      // 木製の柄
      stroke(47, 111 + bob, 128, 72 + bob, 3.0, (x, y) =>
        ((x + y) % 5 === 0) ? 1 : (bayer(x, y) < 0.65 ? 2 : 1));
      stroke(50, 108 + bob, 124, 71 + bob, 0.65, 2);
    }, 2.2);

    // 宙にぶらんと浮かぶブーツ
    layer(() => {
      ellipse(66, 133 + bob, 7.8, 5.2, (x, y) => y < 131 + bob ? 2 : 1);
      ellipse(91, 134 + bob, 7.8, 5.2, (x, y) => y < 132 + bob ? 2 : 1);
    }, 2);

    // 黒マントと紫ドレス
    layer(() => {
      // 広がった黒マント
      poly([
        [52, 86 + bob], [104, 86 + bob],
        [114 + sway * 0.4, 123 + bob],
        [98, 126 + bob], [78, 123 + bob],
        [58, 126 + bob], [42 - sway * 0.4, 123 + bob]
      ], (x, y) => {
        const fold = Math.sin((x - 78) * 0.28) * 0.14;
        return cloakTone(x, y, clamp(0.45 - (x - 50) * 0.006 + fold, 0.08, 0.86));
      });
      // 白い裾ハイライト線
      curve([[45 - sway * 0.3, 119 + bob], [60, 123 + bob], [78, 120 + bob], [96, 123 + bob], [111 + sway * 0.3, 119 + bob]], 0.75, 2);
      // 胸元の紫リボンベスト
      poly([[64, 88 + bob], [92, 88 + bob], [98, 118 + bob], [58, 118 + bob]], (x, y) =>
        purpleTone(x, y, clamp(0.68 - (x - 62) * 0.01 - (y - 88 - bob) * 0.008, 0.18, 0.86)));
      // 白いフリル襟と星ペンダント
      poly([[56, 86 + bob], [100, 86 + bob], [94, 94 + bob], [78, 92 + bob], [62, 94 + bob]], 2);
      ellipse(78, 96 + bob, 3.6, 3.6, 2);
      put(78, 96 + bob, 1);
      // 細い縦の白ハイライトライン
      stroke(66, 98 + bob, 63, 115 + bob, 0.7, 2);
    }, 2.3);

    // 腕（ほうきをぎゅっと抱える）
    layer(() => {
      curve([[56, 94 + bob], [57, 105 + bob], [68, 102 + bob]], 4.8, (x, y) => cloakTone(x, y, 0.32));
      ellipse(68, 101 + bob, 4.4, 3.8, 2);
      curve([[99, 92 + bob], [107, 89 + bob], [110, 81 + bob]], 4.4, (x, y) => cloakTone(x, y, 0.28));
      ellipse(111, 80 + bob, 4.4, 3.8, 2);
    }, 2);

    // ふわふわの丸いカール髪と可愛い顔
    layer(() => {
      ellipse(78, 70 + bob, 27.5, 19.0, (x, y) => {
        const strand = ((x * 2 + y) % 6 + 6) % 6 === 0;
        return (strand || bayer(x, y) > clamp(0.64 - (y - 56 - bob) * 0.012, 0.16, 0.82)) ? 1 : 2;
      });
      ellipse(54, 78 + bob, 9.0, 12.0, (x, y) => ((x + y) % 5 === 0) ? 1 : (bayer(x, y) < 0.56 ? 2 : 1));
      ellipse(102, 78 + bob, 9.0, 12.0, (x, y) => ((x + y) % 5 === 0) ? 1 : (bayer(x, y) < 0.5 ? 2 : 1));
      // 顔
      ellipse(78, 70 + bob, 19.5, 16.5, (x, y) => {
        const v = (y - (70 + bob)) / 16.5;
        return bayer(x, y) < (v < -0.25 ? 0.6 : 0.98) ? 2 : 1;
      });
      // 前髪
      poly([
        [56, 56 + bob], [100, 56 + bob], [99, 66 + bob],
        [91, 61 + bob], [84, 67 + bob], [78, 60 + bob],
        [70, 67 + bob], [64, 61 + bob], [56, 68 + bob]
      ], (x, y) => purpleTone(x, y, clamp(0.55 - (y - 56 - bob) * 0.02, 0.14, 0.72)));
      // 大きなきらきら目
      if (blink) {
        curve([[66, 71 + bob], [70, 68.5 + bob], [74, 71 + bob]], 1.0, 1);
        curve([[82, 71 + bob], [86, 68.5 + bob], [90, 71 + bob]], 1.0, 1);
      } else {
        for (const ex of [69, 87]) {
          ellipse(ex, 72 + bob, 4.3, 5.2, 1);
          ellipse(ex - 1, 70 + bob, 2.0, 2.2, 2);
          put(ex + 1.4, 74.2 + bob, 2);
        }
      }
      // 頬の斜線と元気な笑顔
      stroke(60, 76 + bob, 62, 78 + bob, 0.45, 1);
      stroke(63, 76 + bob, 65, 78 + bob, 0.45, 1);
      stroke(91, 76 + bob, 93, 78 + bob, 0.45, 1);
      stroke(94, 76 + bob, 96, 78 + bob, 0.45, 1);
      curve([[74, 79 + bob], [78, 82 + bob], [82, 79 + bob]], 0.9, 1);
    }, 2.2);

    // 大きなとんがり魔女帽子
    layer(() => {
      const tipX = 114 + sway * 1.1;
      const tipY = 23 + bob + Math.abs(sway) * 0.5;
      // 広いつば
      ellipse(78, 55 + bob, 41, 13, (x, y) =>
        purpleTone(x, y, y < 55 + bob ? 0.54 : 0.18));
      // とんがりコーン（右へ可愛く折れ曲がる）
      poly([
        [52, 54 + bob], [60, 28 + bob], [76, 17 + bob],
        [98, 17 + bob], [tipX, tipY],
        [103, 27 + bob], [99, 34 + bob], [104, 54 + bob]
      ], (x, y) => purpleTone(x, y, clamp(0.76 - (x - 52) * 0.009 - (y - 16 - bob) * 0.011, 0.16, 0.92)));
      // 帽子リボン帯と金属バックル
      poly([[53, 47 + bob], [103, 47 + bob], [104, 54 + bob], [52, 54 + bob]], 1);
      poly([[71, 45 + bob], [83, 45 + bob], [83, 55 + bob], [71, 55 + bob]], 2);
      poly([[73.5, 47.5 + bob], [80.5, 47.5 + bob], [80.5, 52.5 + bob], [73.5, 52.5 + bob]], 1);
      // 帽子の白ハイライト曲線
      curve([[62, 34 + bob], [72, 23 + bob], [88, 22 + bob]], 1.4, 2);
      curve([[42, 55 + bob], [78, 61 + bob], [114, 55 + bob]], 0.9, 2);
    }, 2.4);

    // ぽんと浮かぶ星光（3つが順番に弾ける）
    const p1 = Math.sin(ph * 2);
    if (p1 > 0.05) starPop(130, Math.round(52 + bob - p1 * 7), Math.round(3 + p1 * 5));
    const p2 = Math.sin(ph * 2 + 2.2);
    if (p2 > 0.1) starPop(31, Math.round(44 + bob - p2 * 6), Math.round(2 + p2 * 5));
    const p3 = Math.sin(ph * 2 + 4.2);
    if (p3 > 0.2) starPop(137, Math.round(80 + bob - p3 * 4), Math.round(2 + p3 * 3));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);
    render(f);
    for (let i = 0; i < DIM * DIM; i++) {
      const v = buf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return char_witch_apprentice_mono;
},
function(){
const char_doctor_white_mono = (() => {
  // お医者さん　12fps・48コマ
  const DIM = 156;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = DIM;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(DIM, DIM);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(DIM * DIM);
  const lay = new Uint8Array(DIM * DIM);
  let x0b = DIM, y0b = DIM, x1b = 0, y1b = 0;

  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function bayer(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  function inkDot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x >= DIM - 3 || y >= DIM - 3 || !c) return;
    buf[y * DIM + x] = c;
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 5 || y < 5 || x >= DIM - 5 || y >= DIM - 5) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    lay[y * DIM + x] = v;
    if (x < x0b) x0b = x;
    if (x > x1b) x1b = x;
    if (y < y0b) y0b = y;
    if (y > y1b) y1b = y;
  }
  function layer(draw, edgeW = 2) {
    x0b = DIM; y0b = DIM; x1b = 0; y1b = 0;
    draw();
    if (x1b < x0b) return;
    const r = Math.ceil(edgeW), r2 = edgeW * edgeW + 0.35;
    for (let y = y0b; y <= y1b; y++) {
      const row = y * DIM;
      for (let x = x0b; x <= x1b; x++) {
        const idx = row + x, v = lay[idx];
        if (!v) continue;
        if (edgeW > 0 && !(lay[idx - 1] && lay[idx + 1] && lay[idx - DIM] && lay[idx + DIM])) {
          for (let dy = -r; dy <= r; dy++) {
            const ty = y + dy;
            if (ty < 3 || ty >= DIM - 3) continue;
            for (let dx = -r; dx <= r; dx++) {
              if (dx * dx + dy * dy > r2) continue;
              const tx = x + dx;
              if (tx >= 3 && tx < DIM - 3 && !lay[ty * DIM + tx]) buf[ty * DIM + tx] = 1;
            }
          }
        }
        buf[idx] = v;
      }
    }
    for (let y = y0b; y <= y1b; y++) lay.fill(0, y * DIM + x0b, y * DIM + x1b + 1);
  }
  function ellipse(cx, cy, rx, ry, col) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= Math.floor(cy + b); y++) {
      const v = (y - cy) / b;
      const sx = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - sx); x <= Math.floor(cx + sx); x++) put(x, y, col);
    }
  }
  function ring(cx, cy, rx, ry, thick, col) {
    const steps = Math.max(24, Math.ceil(Math.max(rx, ry) * 7));
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * Math.PI * 2;
      ellipse(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, thick, thick, col);
    }
  }
  function poly(pts, col) {
    let minY = 999, maxY = -999;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    for (let y = Math.ceil(minY - 0.1); y <= Math.floor(maxY + 0.1); y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const ax = pts[j][0], ay = pts[j][1], bx = pts[i][0], by = pts[i][1];
        if ((ay <= sy) !== (by <= sy)) xs.push(ax + (sy - ay) * (bx - ax) / (by - ay));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) put(x, y, col);
      }
    }
  }
  function stroke(x0, y0, x1, y1, r, col) {
    const dist = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= dist; i++) {
      const t = i / dist;
      const x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
      if (r <= 0.6) put(x, y, col);
      else ellipse(x, y, r, r, col);
    }
  }
  function curve(pts, r, col) {
    for (let i = 1; i < pts.length; i++) stroke(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, col);
  }
  function spark(cx, cy, r) {
    const ri = Math.round(r);
    if (ri < 2) return;
    for (let d = -ri - 1; d <= ri + 1; d++) {
      inkDot(cx + d, cy - 1, 1); inkDot(cx + d, cy + 1, 1);
      inkDot(cx - 1, cy + d, 1); inkDot(cx + 1, cy + d, 1);
    }
    for (let d = -ri; d <= ri; d++) { inkDot(cx + d, cy, 2); inkDot(cx, cy + d, 2); }
  }

  function coatTone(x, y, l) {
    if (l > 0.78) return 2;
    return bayer(x, y) < clamp(l, 0.35, 1) ? 2 : 1;
  }
  function slacksTone(x, y, l) {
    const h = ((x + y) % 5 + 5) % 5 === 0;
    if (l < 0.25) return 1;
    return (h || bayer(x, y) > l) ? 1 : 2;
  }
  function hairTone(x, y, l) {
    const line = ((x * 2 + y) % 6 + 6) % 6 === 0;
    if (l > 0.74) return 2;
    return (line || bayer(x, y) > l) ? 1 : 2;
  }

  function render(f) {
    const ph = (f / 48) * Math.PI * 2;
    const bob = Math.round(Math.sin(ph) * 1.6);
    const nod = Math.round(Math.max(0, Math.sin(ph * 2 - 0.8)) * 3.0);
    const headY = bob + nod;
    const blink = (f >= 30 && f <= 32);

    // ズボンと革靴
    layer(() => {
      poly([[60, 114 + bob * 0.4], [76, 114 + bob * 0.4], [75, 134], [59, 134]], (x, y) =>
        slacksTone(x, y, x < 67 ? 0.56 : 0.3));
      poly([[84, 114 + bob * 0.4], [100, 114 + bob * 0.4], [101, 134], [85, 134]], (x, y) =>
        slacksTone(x, y, x < 92 ? 0.52 : 0.26));
    }, 2);
    layer(() => {
      ellipse(66, 137, 11, 5.8, (x, y) => y < 135 ? (bayer(x, y) < 0.7 ? 2 : 1) : 1);
      stroke(59, 134, 65, 133, 0.8, 2);
      ellipse(94, 137, 11, 5.8, (x, y) => y < 135 ? (bayer(x, y) < 0.65 ? 2 : 1) : 1);
      stroke(87, 134, 93, 133, 0.8, 2);
    }, 2.2);

    // 白衣と内側のシャツ・ネクタイ
    layer(() => {
      poly([
        [52, 74 + bob], [108, 74 + bob],
        [114, 124 + bob * 0.4], [85, 126 + bob * 0.4],
        [80, 108 + bob * 0.4], [75, 126 + bob * 0.4],
        [46, 124 + bob * 0.4]
      ], (x, y) => {
        const fold = Math.sin((x - 80) * 0.22) * 0.1;
        const l = clamp(0.95 - (x - 48) * 0.005 - (y - 74 - bob) * 0.004 + fold, 0.48, 1.0);
        return coatTone(x, y, l);
      });
      // インナーの青系スクラブシャツ（細かい斜線トーン）
      poly([[71, 75 + bob], [89, 75 + bob], [85, 112 + bob], [75, 112 + bob]], (x, y) =>
        bayer(x, y) < clamp(0.55 - (x - 72) * 0.012, 0.2, 0.7) ? 2 : 1);
      // 濃色のネクタイ
      poly([[78, 76 + bob], [82, 76 + bob], [83, 99 + bob], [80, 104 + bob], [77, 99 + bob]], 1);
      put(80, 81 + bob, 2);
      // 白衣のテーラードラペル（襟）
      poly([[60, 74 + bob], [71, 74 + bob], [75, 97 + bob], [66, 87 + bob]], 2);
      poly([[100, 74 + bob], [89, 74 + bob], [85, 97 + bob], [94, 87 + bob]], 2);
      curve([[61, 75 + bob], [66, 87 + bob], [75, 97 + bob]], 0.85, 1);
      curve([[99, 75 + bob], [94, 87 + bob], [85, 97 + bob]], 0.85, 1);
      // 胸ポケットとペン
      poly([[90, 91 + bob], [103, 91 + bob], [103, 104 + bob], [90, 104 + bob]], 2);
      stroke(90, 91 + bob, 103, 91 + bob, 0.9, 1);
      stroke(90, 91 + bob, 90, 104 + bob, 0.65, 1);
      stroke(103, 91 + bob, 103, 104 + bob, 0.65, 1);
      stroke(90, 104 + bob, 103, 104 + bob, 0.65, 1);
      stroke(94, 85 + bob, 94, 92 + bob, 1.1, 1);
      stroke(98, 86 + bob, 98, 92 + bob, 0.9, 1);
      // 白衣のボタン
      ellipse(85, 106 + bob, 2.0, 2.0, 1);
      put(84.4, 105.4 + bob, 2);
    }, 2.3);

    // 首に掛けた聴診器
    layer(() => {
      curve([[66, 74 + bob], [63, 90 + bob], [67, 104 + bob], [71, 108 + bob]], 1.8, 1);
      curve([[93, 74 + bob], [96, 88 + bob], [94, 101 + bob], [89, 104 + bob]], 1.8, 1);
      curve([[65, 76 + bob], [63, 89 + bob], [67, 102 + bob]], 0.45, 2);
      // 金属のチェストピース
      ellipse(88, 106 + bob, 6.2, 6.2, (x, y) => bayer(x, y) < 0.72 ? 2 : 1);
      ellipse(88, 106 + bob, 3.2, 3.2, 1);
      ellipse(87, 105 + bob, 1.4, 1.4, 2);
    }, 1.4);

    // 左腕（画面右・ポケット付近でリラックス）
    layer(() => {
      curve([[107, 79 + bob], [116, 94 + bob], [113, 111 + bob]], 5.8, (x, y) =>
        coatTone(x, y, clamp(0.92 - (x - 107) * 0.015, 0.55, 0.98)));
      ellipse(113, 112 + bob, 5.2, 5.0, 2);
    }, 2.2);

    // 右腕とカルテ（画面左）
    const chartY = bob + Math.round(Math.sin(ph - 0.5) * 1.8);
    layer(() => {
      curve([[53, 79 + bob], [42, 92 + bob], [44, 102 + chartY]], 5.8, (x, y) => coatTone(x, y, 0.92));
    }, 2.2);
    layer(() => {
      // 木製バインダー
      poly([[22, 76 + chartY], [49, 73 + chartY], [52, 108 + chartY], [25, 111 + chartY]], (x, y) =>
        ((x + y) % 5 === 0) ? 1 : (bayer(x, y) < 0.48 ? 2 : 1));
      // 白い問診票
      poly([[26, 80 + chartY], [46, 78 + chartY], [48, 104 + chartY], [28, 106 + chartY]], 2);
      // 金属クリップ
      poly([[31, 72 + chartY], [40, 71 + chartY], [40, 79 + chartY], [31, 80 + chartY]], 1);
      stroke(32.5, 74 + chartY, 38.5, 73.5 + chartY, 0.7, 2);
      // カルテの赤十字アイコンと記入線
      stroke(33, 84 + chartY, 33.5, 90 + chartY, 1.1, 1);
      stroke(30, 87 + chartY, 36.5, 86.5 + chartY, 1.1, 1);
      for (let i = 0; i < 4; i++) {
        stroke(31 + i * 0.2, 94 + i * 3 + chartY, 44, 92.5 + i * 3 + chartY, 0.55, 1);
      }
      // カルテを持つ手
      ellipse(46, 100 + chartY, 5.2, 4.5, 2);
    }, 2.1);

    // 頭部（耳・顔・丸眼鏡・優しい笑顔）
    layer(() => {
      ellipse(54, 52 + headY, 5.0, 6.2, 2);
      ellipse(106, 52 + headY, 5.0, 6.2, 2);
      ellipse(80, 50 + headY, 24.5, 23.0, (x, y) => {
        const v = (y - (50 + headY)) / 23;
        return bayer(x, y) < (v < -0.35 ? 0.65 : 0.99) ? 2 : 1;
      });
      // きちんと分けた茶髪
      poly([
        [54, 48 + headY], [54, 30 + headY], [68, 17 + headY],
        [86, 16 + headY], [102, 24 + headY], [106, 48 + headY],
        [98, 42 + headY], [90, 35 + headY], [78, 39 + headY],
        [68, 33 + headY], [59, 41 + headY]
      ], (x, y) => hairTone(x, y, clamp(0.72 - (y - 16 - headY) * 0.015 - (x - 54) * 0.005, 0.16, 0.88)));
      curve([[62, 26 + headY], [76, 21 + headY], [92, 25 + headY]], 1.2, 2);
      // 優しい目
      if (blink) {
        curve([[64, 52 + headY], [69, 49.5 + headY], [74, 52 + headY]], 1.0, 1);
        curve([[86, 52 + headY], [91, 49.5 + headY], [96, 52 + headY]], 1.0, 1);
      } else {
        for (const ex of [69, 91]) {
          ellipse(ex, 52 + headY, 3.8, 4.4, 1);
          ellipse(ex - 0.8, 50.5 + headY, 1.6, 1.7, 2);
          put(ex + 1.2, 54 + headY, 2);
        }
      }
      // 穏やかな眉
      curve([[64, 44 + headY], [69, 42.5 + headY], [74, 44 + headY]], 0.75, 1);
      curve([[86, 44 + headY], [91, 42.5 + headY], [96, 44 + headY]], 0.75, 1);
      // 大きな丸眼鏡（フレームと斜め反射）
      ring(69, 52 + headY, 8.6, 8.0, 1.05, 1);
      ring(91, 52 + headY, 8.6, 8.0, 1.05, 1);
      stroke(77.5, 51 + headY, 82.5, 51 + headY, 1.05, 1);
      stroke(55, 49 + headY, 60.5, 51 + headY, 0.9, 1);
      stroke(99.5, 51 + headY, 105, 49 + headY, 0.9, 1);
      // レンズのきらり反射（動く）
      const gl = (f % 48) < 16 ? ((f % 16) - 8) * 0.6 : -99;
      if (gl > -10) {
        stroke(65 + gl, 47 + headY, 69 + gl, 53 + headY, 0.7, 2);
        stroke(87 + gl, 47 + headY, 91 + gl, 53 + headY, 0.7, 2);
      }
      // 安心感のある優しい笑顔
      curve([[74, 62 + headY], [80, 66 + headY], [86, 62 + headY]], 0.95, 1);
    }, 2.3);

    // 頼もしいきらり
    const sp = Math.sin(ph * 2 + 0.4);
    if (sp > 0.25) spark(120, Math.round(30 + bob - sp * 3), Math.round(2 + sp * 4));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);
    render(f);
    for (let i = 0; i < DIM * DIM; i++) {
      const v = buf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return char_doctor_white_mono;
},
function(){
const char_nurse_cap_mono = (() => {
  // 看護師さん　12fps・48コマ
  const DIM = 156;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = DIM;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(DIM, DIM);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(DIM * DIM);
  const lay = new Uint8Array(DIM * DIM);
  let x0b = DIM, y0b = DIM, x1b = 0, y1b = 0;

  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function bayer(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  function inkDot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x >= DIM - 3 || y >= DIM - 3 || !c) return;
    buf[y * DIM + x] = c;
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 5 || y < 5 || x >= DIM - 5 || y >= DIM - 5) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    lay[y * DIM + x] = v;
    if (x < x0b) x0b = x;
    if (x > x1b) x1b = x;
    if (y < y0b) y0b = y;
    if (y > y1b) y1b = y;
  }
  function layer(draw, edgeW = 2) {
    x0b = DIM; y0b = DIM; x1b = 0; y1b = 0;
    draw();
    if (x1b < x0b) return;
    const r = Math.ceil(edgeW), r2 = edgeW * edgeW + 0.35;
    for (let y = y0b; y <= y1b; y++) {
      const row = y * DIM;
      for (let x = x0b; x <= x1b; x++) {
        const idx = row + x, v = lay[idx];
        if (!v) continue;
        if (edgeW > 0 && !(lay[idx - 1] && lay[idx + 1] && lay[idx - DIM] && lay[idx + DIM])) {
          for (let dy = -r; dy <= r; dy++) {
            const ty = y + dy;
            if (ty < 3 || ty >= DIM - 3) continue;
            for (let dx = -r; dx <= r; dx++) {
              if (dx * dx + dy * dy > r2) continue;
              const tx = x + dx;
              if (tx >= 3 && tx < DIM - 3 && !lay[ty * DIM + tx]) buf[ty * DIM + tx] = 1;
            }
          }
        }
        buf[idx] = v;
      }
    }
    for (let y = y0b; y <= y1b; y++) lay.fill(0, y * DIM + x0b, y * DIM + x1b + 1);
  }
  function ellipse(cx, cy, rx, ry, col) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= Math.floor(cy + b); y++) {
      const v = (y - cy) / b;
      const sx = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - sx); x <= Math.floor(cx + sx); x++) put(x, y, col);
    }
  }
  function poly(pts, col) {
    let minY = 999, maxY = -999;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    for (let y = Math.ceil(minY - 0.1); y <= Math.floor(maxY + 0.1); y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const ax = pts[j][0], ay = pts[j][1], bx = pts[i][0], by = pts[i][1];
        if ((ay <= sy) !== (by <= sy)) xs.push(ax + (sy - ay) * (bx - ax) / (by - ay));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) put(x, y, col);
      }
    }
  }
  function stroke(x0, y0, x1, y1, r, col) {
    const dist = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= dist; i++) {
      const t = i / dist;
      const x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
      if (r <= 0.6) put(x, y, col);
      else ellipse(x, y, r, r, col);
    }
  }
  function curve(pts, r, col) {
    for (let i = 1; i < pts.length; i++) stroke(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, col);
  }
  function crossIcon(cx, cy, r) {
    const ri = Math.round(r);
    if (ri < 2) return;
    for (let d = -ri - 1; d <= ri + 1; d++) {
      for (let w = -2; w <= 2; w++) {
        inkDot(cx + d, cy + w, 1);
        inkDot(cx + w, cy + d, 1);
      }
    }
    for (let d = -ri + 1; d <= ri - 1; d++) {
      inkDot(cx + d, cy, 2); inkDot(cx, cy + d, 2);
      inkDot(cx + d, cy - 1, 2); inkDot(cx - 1, cy + d, 2);
    }
  }

  function pinkTone(x, y, l) {
    if (l > 0.88) return 2;
    return bayer(x, y) < clamp(l, 0.55, 0.96) ? 2 : 1;
  }
  function hairTone(x, y, l) {
    const s = ((x * 2 - y) % 6 + 6) % 6 === 0;
    if (l > 0.72) return 2;
    return (s || bayer(x, y) > l) ? 1 : 2;
  }
  function redCross(x, y) {
    const h = ((x + y) % 3 + 3) % 3 === 0;
    return h ? 2 : 1;
  }

  function render(f) {
    const ph = (f / 48) * Math.PI * 2;
    const stepL = Math.max(0, Math.sin(ph * 2)) * 4.5;
    const stepR = Math.max(0, -Math.sin(ph * 2)) * 4.5;
    const bob = -Math.round(Math.abs(Math.sin(ph * 2)) * 2.5);
    const tilt = Math.sin(ph * 2) * 1.8;
    const blink = (f >= 20 && f <= 22);

    // 白いタイツと丸みあるナースシューズ（小さく足踏み）
    layer(() => {
      poly([[56, 118 + bob * 0.4], [69, 118 + bob * 0.4], [69, 134 - stepL], [56, 134 - stepL]], 2);
      ellipse(62, 136 - stepL, 10.5, 5.8, (x, y) => y < 134 - stepL ? 2 : (bayer(x, y) < 0.6 ? 2 : 1));
      stroke(57, 132 - stepL, 67, 132 - stepL, 0.8, 1);
    }, 2);
    layer(() => {
      poly([[83, 118 + bob * 0.4], [96, 118 + bob * 0.4], [96, 134 - stepR], [83, 134 - stepR]], 2);
      ellipse(90, 136 - stepR, 10.5, 5.8, (x, y) => y < 134 - stepR ? 2 : (bayer(x, y) < 0.6 ? 2 : 1));
      stroke(85, 132 - stepR, 95, 132 - stepR, 0.8, 1);
    }, 2);

    // 淡いピンクの清潔な制服（ドット網点の明るいトーン＋白襟・エプロン）
    layer(() => {
      poly([
        [52 + tilt * 0.3, 82 + bob], [100 + tilt * 0.3, 82 + bob],
        [108, 122 + bob * 0.5], [76, 126 + bob * 0.5], [44, 122 + bob * 0.5]
      ], (x, y) => {
        const pleat = Math.sin((x - 76) * 0.25) * 0.08;
        return pinkTone(x, y, clamp(0.84 - (x - 48) * 0.004 - (y - 82 - bob) * 0.003 + pleat, 0.56, 0.96));
      });
      // 白い裾トリム
      poly([[46, 116 + bob * 0.5], [106, 116 + bob * 0.5], [108, 122 + bob * 0.5], [44, 122 + bob * 0.5]], 2);
      stroke(46, 116 + bob * 0.5, 106, 116 + bob * 0.5, 0.7, 1);
      // 白いエプロン（中央）
      poly([[58, 86 + bob], [94, 86 + bob], [98, 121 + bob * 0.5], [54, 121 + bob * 0.5]], (x, y) =>
        bayer(x, y) < clamp(0.98 - (y - 86 - bob) * 0.004, 0.72, 1.0) ? 2 : 1);
      stroke(58, 86 + bob, 54, 120 + bob * 0.5, 0.7, 1);
      stroke(94, 86 + bob, 98, 120 + bob * 0.5, 0.7, 1);
      // 淡いピンクのベルト
      poly([[50, 99 + bob], [102, 99 + bob], [103, 105 + bob], [49, 105 + bob]], (x, y) => pinkTone(x, y, 0.64));
      stroke(50, 99 + bob, 102, 99 + bob, 0.65, 1);
      // 丸襟（ピーターパンカラー）
      ellipse(66, 85 + bob, 10.5, 5.2, 2);
      ellipse(86, 85 + bob, 10.5, 5.2, 2);
    }, 2.2);

    // 頭部（ふんわり丸みある肩までの茶髪・顔・優しい笑顔）
    layer(() => {
      ellipse(76 + tilt, 65 + bob, 27.5, 20.0, (x, y) =>
        hairTone(x, y, clamp(0.74 - (y - 48 - bob) * 0.012, 0.18, 0.88)));
      ellipse(50 + tilt * 0.7, 76 + bob, 9.5, 13.5, (x, y) =>
        hairTone(x, y, clamp(0.68 - (y - 64 - bob) * 0.014, 0.16, 0.84)));
      ellipse(102 + tilt * 0.7, 76 + bob, 9.5, 13.5, (x, y) =>
        hairTone(x, y, clamp(0.64 - (y - 64 - bob) * 0.014, 0.14, 0.8)));
      // 顔
      ellipse(76 + tilt, 66 + bob, 22, 19, (x, y) => {
        const v = (y - (66 + bob)) / 19;
        return bayer(x, y) < (v < -0.25 ? 0.66 : 0.99) ? 2 : 1;
      });
      // ふんわり前髪
      poly([
        [51 + tilt, 46 + bob], [101 + tilt, 46 + bob], [101 + tilt, 60 + bob],
        [91 + tilt, 54 + bob], [83 + tilt, 62 + bob], [76 + tilt, 54 + bob],
        [68 + tilt, 62 + bob], [60 + tilt, 54 + bob], [51 + tilt, 61 + bob]
      ], (x, y) => hairTone(x, y, clamp(0.78 - (y - 46 - bob) * 0.02, 0.22, 0.9)));
      curve([[58 + tilt, 51 + bob], [74 + tilt, 48 + bob], [92 + tilt, 51 + bob]], 0.9, 2);
      // ぱっちり優しい目
      if (blink) {
        curve([[62 + tilt, 68 + bob], [67 + tilt, 65.5 + bob], [72 + tilt, 68 + bob]], 1.0, 1);
        curve([[80 + tilt, 68 + bob], [85 + tilt, 65.5 + bob], [90 + tilt, 68 + bob]], 1.0, 1);
      } else {
        for (const ex of [67 + tilt, 85 + tilt]) {
          ellipse(ex, 68 + bob, 4.3, 5.1, 1);
          ellipse(ex - 0.9, 66 + bob, 1.9, 2.0, 2);
          put(ex + 1.4, 70.2 + bob, 2);
          curve([[ex - 5, 64 + bob], [ex, 62.5 + bob], [ex + 5, 64 + bob]], 0.7, 1);
        }
      }
      // 頬の可愛い斜線
      stroke(57 + tilt, 73 + bob, 59 + tilt, 75 + bob, 0.45, 1);
      stroke(60 + tilt, 73 + bob, 62 + tilt, 75 + bob, 0.45, 1);
      stroke(90 + tilt, 73 + bob, 92 + tilt, 75 + bob, 0.45, 1);
      stroke(93 + tilt, 73 + bob, 95 + tilt, 75 + bob, 0.45, 1);
      // にっこり口
      curve([[71 + tilt, 76 + bob], [76 + tilt, 79.5 + bob], [81 + tilt, 76 + bob]], 0.9, 1);
    }, 2.2);

    // 白いナースキャップ（中央に赤十字）
    layer(() => {
      poly([
        [52 + tilt, 45 + bob], [47 + tilt, 25 + bob],
        [76 + tilt, 17 + bob], [105 + tilt, 25 + bob], [100 + tilt, 45 + bob]
      ], (x, y) => bayer(x, y) < clamp(0.98 - (y - 17 - bob) * 0.008, 0.7, 1.0) ? 2 : 1);
      curve([[49 + tilt, 40 + bob], [76 + tilt, 42 + bob], [103 + tilt, 40 + bob]], 0.85, 1);
      // キャップ中央の十字マーク
      poly([[72.5 + tilt, 23 + bob], [79.5 + tilt, 23 + bob], [79.5 + tilt, 37 + bob], [72.5 + tilt, 37 + bob]], redCross);
      poly([[68.5 + tilt, 27 + bob], [83.5 + tilt, 27 + bob], [83.5 + tilt, 33 + bob], [68.5 + tilt, 33 + bob]], redCross);
      stroke(76 + tilt, 25 + bob, 76 + tilt, 35 + bob, 0.45, 1);
    }, 2.3);

    // 救急ポーチ（両手で大切に抱える）
    const pouchY = bob + Math.round(Math.sin(ph * 2 - 0.5) * 1.5);
    layer(() => {
      poly([
        [55, 96 + pouchY], [97, 96 + pouchY],
        [99, 118 + pouchY], [53, 118 + pouchY]
      ], (x, y) => bayer(x, y) < (y < 103 + pouchY ? 1.0 : 0.86) ? 2 : 1);
      // フタの折り返しライン
      curve([[55, 102 + pouchY], [76, 105 + pouchY], [97, 102 + pouchY]], 0.9, 1);
      // 持ち手
      curve([[68, 96 + pouchY], [76, 90 + pouchY], [84, 96 + pouchY]], 1.4, 1);
      // 大きな十字マーク
      poly([[72.5, 100 + pouchY], [79.5, 100 + pouchY], [79.5, 115 + pouchY], [72.5, 115 + pouchY]], redCross);
      poly([[68, 104 + pouchY], [84, 104 + pouchY], [84, 111 + pouchY], [68, 111 + pouchY]], redCross);
    }, 2.2);

    // ポーチを添える可愛い両袖と手
    layer(() => {
      curve([[51, 86 + bob], [45, 99 + bob], [55, 106 + pouchY]], 5.0, (x, y) => pinkTone(x, y, 0.84));
      ellipse(56, 106 + pouchY, 5.2, 4.6, 2);
      curve([[101, 86 + bob], [107, 99 + bob], [97, 106 + pouchY]], 5.0, (x, y) => pinkTone(x, y, 0.78));
      ellipse(96, 106 + pouchY, 5.2, 4.6, 2);
    }, 2);

    // 十字マークがふんわり光るエフェクト
    const p1 = Math.sin(ph * 2);
    if (p1 > 0.15) crossIcon(122, Math.round(48 + bob - p1 * 5), Math.round(4 + p1 * 4));
    const p2 = Math.sin(ph * 2 + 2.4);
    if (p2 > 0.3) crossIcon(32, Math.round(98 + bob - p2 * 4), Math.round(3 + p2 * 3));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);
    render(f);
    for (let i = 0; i < DIM * DIM; i++) {
      const v = buf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return char_nurse_cap_mono;
},
function(){
const char_police_officer_mono = (() => {
  // おまわりさん　12fps・48コマ
  const DIM = 156;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = DIM;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(DIM, DIM);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(DIM * DIM);
  const lay = new Uint8Array(DIM * DIM);
  let x0b = DIM, y0b = DIM, x1b = 0, y1b = 0;

  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function bayer(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  function inkDot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x >= DIM - 3 || y >= DIM - 3 || !c) return;
    buf[y * DIM + x] = c;
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 5 || y < 5 || x >= DIM - 5 || y >= DIM - 5) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    lay[y * DIM + x] = v;
    if (x < x0b) x0b = x;
    if (x > x1b) x1b = x;
    if (y < y0b) y0b = y;
    if (y > y1b) y1b = y;
  }
  function layer(draw, edgeW = 2) {
    x0b = DIM; y0b = DIM; x1b = 0; y1b = 0;
    draw();
    if (x1b < x0b) return;
    const r = Math.ceil(edgeW), r2 = edgeW * edgeW + 0.35;
    for (let y = y0b; y <= y1b; y++) {
      const row = y * DIM;
      for (let x = x0b; x <= x1b; x++) {
        const idx = row + x, v = lay[idx];
        if (!v) continue;
        if (edgeW > 0 && !(lay[idx - 1] && lay[idx + 1] && lay[idx - DIM] && lay[idx + DIM])) {
          for (let dy = -r; dy <= r; dy++) {
            const ty = y + dy;
            if (ty < 3 || ty >= DIM - 3) continue;
            for (let dx = -r; dx <= r; dx++) {
              if (dx * dx + dy * dy > r2) continue;
              const tx = x + dx;
              if (tx >= 3 && tx < DIM - 3 && !lay[ty * DIM + tx]) buf[ty * DIM + tx] = 1;
            }
          }
        }
        buf[idx] = v;
      }
    }
    for (let y = y0b; y <= y1b; y++) lay.fill(0, y * DIM + x0b, y * DIM + x1b + 1);
  }
  function ellipse(cx, cy, rx, ry, col) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= Math.floor(cy + b); y++) {
      const v = (y - cy) / b;
      const sx = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - sx); x <= Math.floor(cx + sx); x++) put(x, y, col);
    }
  }
  function poly(pts, col) {
    let minY = 999, maxY = -999;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    for (let y = Math.ceil(minY - 0.1); y <= Math.floor(maxY + 0.1); y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const ax = pts[j][0], ay = pts[j][1], bx = pts[i][0], by = pts[i][1];
        if ((ay <= sy) !== (by <= sy)) xs.push(ax + (sy - ay) * (bx - ax) / (by - ay));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) put(x, y, col);
      }
    }
  }
  function stroke(x0, y0, x1, y1, r, col) {
    const dist = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= dist; i++) {
      const t = i / dist;
      const x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
      if (r <= 0.6) put(x, y, col);
      else ellipse(x, y, r, r, col);
    }
  }
  function curve(pts, r, col) {
    for (let i = 1; i < pts.length; i++) stroke(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, col);
  }
  function twinkle(cx, cy, r) {
    const ri = Math.round(r);
    if (ri < 2) return;
    for (let d = -ri - 1; d <= ri + 1; d++) {
      inkDot(cx + d, cy - 1, 1); inkDot(cx + d, cy + 1, 1);
      inkDot(cx - 1, cy + d, 1); inkDot(cx + 1, cy + d, 1);
    }
    for (let d = -ri; d <= ri; d++) { inkDot(cx + d, cy, 2); inkDot(cx, cy + d, 2); }
  }

  function navyTone(x, y, l) {
    const h = ((x + y) % 5 + 5) % 5 === 0;
    const h2 = ((x - y) % 5 + 5) % 5 === 0;
    if (l > 0.84) return 2;
    if (l < 0.16) return 1;
    if (l < 0.4) return (h || h2 || bayer(x, y) > l + 0.08) ? 1 : 2;
    return (h || bayer(x, y) > l) ? 1 : 2;
  }

  function render(f) {
    const ph = (f / 48) * Math.PI * 2;
    const bob = Math.round(Math.sin(ph) * 1.5);
    const saluteLift = Math.round(Math.sin(ph * 2) * 3.0);
    const blink = (f >= 36 && f <= 38);

    // ズボンとピカピカの革靴
    layer(() => {
      poly([[59, 114 + bob * 0.4], [76, 114 + bob * 0.4], [75, 134], [58, 134]], (x, y) =>
        navyTone(x, y, x < 67 ? 0.5 : 0.22));
      poly([[84, 114 + bob * 0.4], [101, 114 + bob * 0.4], [102, 134], [85, 134]], (x, y) =>
        navyTone(x, y, x < 92 ? 0.46 : 0.2));
      // ズボンのセンタープレス（白ライン）
      stroke(66, 117 + bob * 0.4, 66, 132, 0.55, 2);
      stroke(93, 117 + bob * 0.4, 93, 132, 0.55, 2);
    }, 2);
    layer(() => {
      ellipse(66, 137, 11, 5.8, 1);
      stroke(59, 134, 68, 134, 0.85, 2);
      ellipse(94, 137, 11, 5.8, 1);
      stroke(87, 134, 96, 134, 0.85, 2);
    }, 2.2);

    // 紺の制服ジャケット
    layer(() => {
      poly([
        [52, 76 + bob], [108, 76 + bob],
        [106, 116 + bob * 0.4], [54, 116 + bob * 0.4]
      ], (x, y) => navyTone(x, y, clamp(0.64 - (x - 52) * 0.008 - (y - 76 - bob) * 0.005, 0.16, 0.78)));
      // 白いインナーシャツと濃色ネクタイ
      poly([[71, 76 + bob], [89, 76 + bob], [84, 93 + bob], [76, 93 + bob]], 2);
      poly([[78, 77 + bob], [82, 77 + bob], [83, 92 + bob], [80, 96 + bob], [77, 92 + bob]], 1);
      // 肩章（エポーレット）
      poly([[50, 75 + bob], [65, 75 + bob], [65, 80 + bob], [50, 80 + bob]], 2);
      poly([[95, 75 + bob], [110, 75 + bob], [110, 80 + bob], [95, 80 + bob]], 2);
      // 胸ポケットと星バッジ
      poly([[60, 89 + bob], [72, 89 + bob], [72, 99 + bob], [60, 99 + bob]], (x, y) => navyTone(x, y, 0.4));
      stroke(60, 89 + bob, 72, 89 + bob, 0.7, 2);
      poly([[88, 89 + bob], [100, 89 + bob], [100, 99 + bob], [88, 99 + bob]], (x, y) => navyTone(x, y, 0.36));
      stroke(88, 89 + bob, 100, 89 + bob, 0.7, 2);
      // 胸の金色記章
      ellipse(66, 85 + bob, 3.6, 3.6, 2);
      put(66, 85 + bob, 1);
      // 金ボタン（縦一列）
      for (const by of [96, 102]) {
        ellipse(80, by + bob, 2.5, 2.5, 2);
        put(80.6, by + 0.6 + bob, 1);
      }
      // 装備ベルトとバックル
      poly([[52, 106 + bob * 0.5], [108, 106 + bob * 0.5], [108, 113 + bob * 0.5], [52, 113 + bob * 0.5]], 1);
      poly([[75, 105 + bob * 0.5], [85, 105 + bob * 0.5], [85, 114 + bob * 0.5], [75, 114 + bob * 0.5]], 2);
      poly([[77.5, 107.5 + bob * 0.5], [82.5, 107.5 + bob * 0.5], [82.5, 111.5 + bob * 0.5], [77.5, 111.5 + bob * 0.5]], 1);
      // 袖白ハイライト
      stroke(55, 81 + bob, 55, 103 + bob, 0.65, 2);
    }, 2.3);

    // 左腕（画面右・まっすぐ気を付け）
    layer(() => {
      curve([[108, 80 + bob], [114, 96 + bob], [112, 111 + bob]], 5.5, (x, y) => navyTone(x, y, 0.34));
      ellipse(112, 112 + bob, 4.8, 5.2, 2);
    }, 2.2);

    // 頭部（きりっとした顔と笑顔）
    layer(() => {
      ellipse(57, 56 + bob, 4.8, 5.8, 2);
      ellipse(103, 56 + bob, 4.8, 5.8, 2);
      ellipse(80, 56 + bob, 22, 20, (x, y) => {
        const v = (y - (56 + bob)) / 20;
        return bayer(x, y) < (v < -0.25 ? 0.55 : 0.99) ? 2 : 1;
      });
      // 短髪もみあげ
      poly([[56, 48 + bob], [62, 48 + bob], [60, 61 + bob], [55, 58 + bob]], 1);
      poly([[98, 48 + bob], [104, 48 + bob], [105, 58 + bob], [100, 61 + bob]], 1);
      // 頼もしい目と眉
      if (blink) {
        curve([[66, 56 + bob], [71, 58 + bob], [75, 56 + bob]], 1.0, 1);
        curve([[85, 56 + bob], [89, 58 + bob], [94, 56 + bob]], 1.0, 1);
      } else {
        for (const ex of [71, 89]) {
          ellipse(ex, 56 + bob, 3.8, 4.5, 1);
          ellipse(ex - 0.8, 54.5 + bob, 1.6, 1.8, 2);
          put(ex + 1.2, 58 + bob, 2);
        }
      }
      stroke(66, 49 + bob, 75, 49 + bob, 1.0, 1);
      stroke(85, 49 + bob, 94, 49 + bob, 1.0, 1);
      // 明るい笑顔
      curve([[73, 66 + bob], [80, 70 + bob], [87, 66 + bob]], 0.95, 1);
    }, 2.2);

    // 制帽（大きなエンブレムと艶あるつば）
    layer(() => {
      // 帽子のトップ
      poly([
        [49, 44 + bob], [45, 29 + bob], [61, 18 + bob],
        [80, 16 + bob], [99, 18 + bob], [115, 29 + bob], [111, 44 + bob]
      ], (x, y) => navyTone(x, y, clamp(0.68 - (x - 45) * 0.006 - (y - 16 - bob) * 0.012, 0.16, 0.82)));
      // 白いトップ縁取りハイライト
      curve([[48, 29 + bob], [62, 20 + bob], [80, 18 + bob], [98, 20 + bob]], 1.1, 2);
      // 帽子の帯
      poly([[50, 39 + bob], [110, 39 + bob], [111, 46 + bob], [49, 46 + bob]], 1);
      stroke(52, 42 + bob, 108, 42 + bob, 0.55, 2);
      // 正面エンブレム（金の盾章）
      poly([
        [80, 21 + bob], [87, 25 + bob], [86, 34 + bob],
        [80, 38 + bob], [74, 34 + bob], [73, 25 + bob]
      ], 2);
      poly([
        [80, 24 + bob], [84, 27 + bob], [83, 32 + bob],
        [80, 35 + bob], [77, 32 + bob], [76, 27 + bob]
      ], (x, y) => ((x + y) % 3 === 0) ? 1 : 2);
      // 艶やかなつば（バイザー）
      poly([[52, 45 + bob], [108, 45 + bob], [102, 52 + bob], [58, 52 + bob]], 1);
      curve([[58, 47.5 + bob], [80, 49.5 + bob], [102, 47.5 + bob]], 0.9, 2);
    }, 2.4);

    // 敬礼する右腕（画面左にきりっと掲げる）
    layer(() => {
      curve([[52, 80 + bob], [33, 76 + bob], [36, 62 + bob], [53, 50 + bob - saluteLift]], 5.5, (x, y) =>
        navyTone(x, y, clamp(0.62 - (y - 50) * 0.008, 0.2, 0.78)));
      // 白い手袋でビシッと敬礼
      poly([
        [56, 44 + bob - saluteLift],
        [63, 47 + bob - saluteLift],
        [58, 55 + bob - saluteLift],
        [49, 51 + bob - saluteLift]
      ], 2);
      stroke(54, 49 + bob - saluteLift, 60, 47 + bob - saluteLift, 0.55, 1);
    }, 2.2);

    // 金章とボタンが順番にきらめく
    const k1 = Math.sin(ph * 2);
    if (k1 > 0.35) twinkle(86, 24 + bob, Math.round(2 + k1 * 5));
    const k2 = Math.sin(ph * 2 + 2.1);
    if (k2 > 0.4) twinkle(66, 84 + bob, Math.round(2 + k2 * 4));
    const k3 = Math.sin(ph * 2 + 4.1);
    if (k3 > 0.45) twinkle(80, 102 + bob, Math.round(2 + k3 * 3));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);
    render(f);
    for (let i = 0; i < DIM * DIM; i++) {
      const v = buf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return char_police_officer_mono;
},
function(){
const char_firefighter_hero_mono = (() => {
  // 消防士さん　12fps・48コマ
  const DIM = 156;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = DIM;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(DIM, DIM);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(DIM * DIM);
  const lay = new Uint8Array(DIM * DIM);
  let x0b = DIM, y0b = DIM, x1b = 0, y1b = 0;

  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function bayer(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 5 || y < 5 || x >= DIM - 5 || y >= DIM - 5) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    lay[y * DIM + x] = v;
    if (x < x0b) x0b = x;
    if (x > x1b) x1b = x;
    if (y < y0b) y0b = y;
    if (y > y1b) y1b = y;
  }
  function layer(draw, edgeW = 2) {
    x0b = DIM; y0b = DIM; x1b = 0; y1b = 0;
    draw();
    if (x1b < x0b) return;
    const r = Math.ceil(edgeW), r2 = edgeW * edgeW + 0.35;
    for (let y = y0b; y <= y1b; y++) {
      const row = y * DIM;
      for (let x = x0b; x <= x1b; x++) {
        const idx = row + x, v = lay[idx];
        if (!v) continue;
        if (edgeW > 0 && !(lay[idx - 1] && lay[idx + 1] && lay[idx - DIM] && lay[idx + DIM])) {
          for (let dy = -r; dy <= r; dy++) {
            const ty = y + dy;
            if (ty < 3 || ty >= DIM - 3) continue;
            for (let dx = -r; dx <= r; dx++) {
              if (dx * dx + dy * dy > r2) continue;
              const tx = x + dx;
              if (tx >= 3 && tx < DIM - 3 && !lay[ty * DIM + tx]) buf[ty * DIM + tx] = 1;
            }
          }
        }
        buf[idx] = v;
      }
    }
    for (let y = y0b; y <= y1b; y++) lay.fill(0, y * DIM + x0b, y * DIM + x1b + 1);
  }
  function ellipse(cx, cy, rx, ry, col) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= Math.floor(cy + b); y++) {
      const v = (y - cy) / b;
      const sx = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - sx); x <= Math.floor(cx + sx); x++) put(x, y, col);
    }
  }
  function poly(pts, col) {
    let minY = 999, maxY = -999;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    for (let y = Math.ceil(minY - 0.1); y <= Math.floor(maxY + 0.1); y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const ax = pts[j][0], ay = pts[j][1], bx = pts[i][0], by = pts[i][1];
        if ((ay <= sy) !== (by <= sy)) xs.push(ax + (sy - ay) * (bx - ax) / (by - ay));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) put(x, y, col);
      }
    }
  }
  function stroke(x0, y0, x1, y1, r, col) {
    const dist = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= dist; i++) {
      const t = i / dist;
      const x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
      if (r <= 0.6) put(x, y, col);
      else ellipse(x, y, r, r, col);
    }
  }
  function curve(pts, r, col) {
    for (let i = 1; i < pts.length; i++) stroke(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, col);
  }

  function coatTone(x, y, l) {
    const h = ((x + y) % 5 + 5) % 5 === 0;
    const h2 = ((x - y) % 5 + 5) % 5 === 0;
    if (l < 0.16) return 1;
    if (l > 0.85) return 2;
    return (h || (l < 0.38 && h2) || bayer(x, y) > l) ? 1 : 2;
  }
  function helmTone(x, y, l) {
    const h = ((x - y) % 6 + 6) % 6 === 0;
    if (l > 0.84) return 2;
    if (l < 0.22) return 1;
    return (h && l < 0.56) || bayer(x, y) > l + 0.08 ? 1 : 2;
  }

  function render(f) {
    const ph = (f / 48) * Math.PI * 2;
    const recoil = Math.round(Math.sin(ph * 4) * 1.4);
    const bob = Math.round(Math.sin(ph * 2) * 1.8);
    const bx = recoil;

    // 背後から足元へ伸びる放水ホース
    layer(() => {
      curve([
        [34 + bx, 106 + bob], [24, 109 + bob],
        [20, 124], [25, 136], [35, 139]
      ], 3.8, (x, y) => ((x + y) % 4 === 0) ? 1 : (bayer(x, y) < 0.78 ? 2 : 1));
    }, 2.2);

    // 長靴とズボン（黄色い反射帯付き）
    layer(() => {
      poly([[40 + bx * 0.4, 114 + bob * 0.3], [57 + bx * 0.4, 114 + bob * 0.3], [56, 135], [39, 135]], (x, y) =>
        coatTone(x, y, 0.35));
      poly([[64 + bx * 0.4, 114 + bob * 0.3], [81 + bx * 0.4, 114 + bob * 0.3], [82, 135], [65, 135]], (x, y) =>
        coatTone(x, y, 0.3));
      // 反射帯
      poly([[39, 122], [57, 122], [57, 127], [39, 127]], 2);
      poly([[65, 122], [82, 122], [82, 127], [65, 127]], 2);
    }, 2);
    layer(() => {
      ellipse(46, 137, 10.5, 5.8, 1);
      stroke(40, 134, 48, 134, 0.85, 2);
      ellipse(76, 137, 11, 5.8, 1);
      stroke(70, 134, 78, 134, 0.85, 2);
    }, 2.2);

    // 重厚な防火服（反射帯がくっきり際立つ）
    layer(() => {
      poly([
        [34 + bx, 76 + bob], [88 + bx, 76 + bob],
        [92 + bx, 117 + bob * 0.4], [30 + bx, 117 + bob * 0.4]
      ], (x, y) => coatTone(x, y, clamp(0.58 - (x - 32 - bx) * 0.008, 0.14, 0.72)));
      // 縦と横の明るい反射帯（白）
      poly([[32 + bx, 95 + bob], [90 + bx, 95 + bob], [91 + bx, 101 + bob], [31 + bx, 101 + bob]], 2);
      poly([[31 + bx, 108 + bob * 0.6], [91 + bx, 108 + bob * 0.6], [92 + bx, 114 + bob * 0.6], [30 + bx, 114 + bob * 0.6]], 2);
      poly([[57 + bx, 76 + bob], [64 + bx, 76 + bob], [64 + bx, 116 + bob * 0.4], [57 + bx, 116 + bob * 0.4]], 1);
      for (const cy of [82, 90, 104]) {
        ellipse(60.5 + bx, cy + bob, 1.8, 1.8, 2);
      }
      // 襟元の黄反射ライン
      stroke(42 + bx, 78 + bob, 78 + bx, 78 + bob, 1.4, 2);
    }, 2.4);

    // 頭部（勇ましい表情）
    layer(() => {
      ellipse(61 + bx, 58 + bob, 20.5, 18.0, (x, y) => {
        const v = (y - (58 + bob)) / 18;
        return bayer(x, y) < (v < -0.2 ? 0.54 : 0.99) ? 2 : 1;
      });
      // きりっとした目と眉
      for (const ex of [53 + bx, 70 + bx]) {
        ellipse(ex, 57 + bob, 3.6, 4.2, 1);
        put(ex - 0.8, 55.5 + bob, 2);
      }
      stroke(48 + bx, 50 + bob, 58 + bx, 52 + bob, 1.0, 1);
      stroke(65 + bx, 52 + bob, 75 + bx, 50 + bob, 1.0, 1);
      // 頼もしい口
      curve([[55 + bx, 66 + bob], [62 + bx, 68 + bob], [68 + bx, 65 + bob]], 0.95, 1);
    }, 2.2);

    // 赤い消防ヘルメット（リブ・広い後頭部ガード・シールド記章）
    layer(() => {
      // 後ろと横のつば
      poly([
        [33 + bx, 46 + bob], [88 + bx, 46 + bob],
        [94 + bx, 57 + bob], [82 + bx, 54 + bob],
        [37 + bx, 54 + bob], [26 + bx, 58 + bob]
      ], (x, y) => helmTone(x, y, 0.36));
      // 丸いヘルメット本体
      poly([
        [35 + bx, 47 + bob], [39 + bx, 27 + bob],
        [54 + bx, 17 + bob], [71 + bx, 18 + bob],
        [83 + bx, 30 + bob], [87 + bx, 47 + bob]
      ], (x, y) => helmTone(x, y, clamp(0.84 - (x - 36 - bx) * 0.01 - (y - 17 - bob) * 0.013, 0.16, 0.94)));
      // 中央のトサカリブ
      poly([[56 + bx, 14 + bob], [65 + bx, 14 + bob], [67 + bx, 36 + bob], [54 + bx, 36 + bob]], 2);
      stroke(57 + bx, 16 + bob, 64 + bx, 16 + bob, 0.7, 1);
      // 前面エンブレムシールド
      poly([
        [61 + bx, 28 + bob], [68 + bx, 31 + bob], [67 + bx, 42 + bob],
        [61 + bx, 45 + bob], [55 + bx, 42 + bob], [54 + bx, 31 + bob]
      ], 2);
      poly([
        [61 + bx, 31 + bob], [65 + bx, 33 + bob], [64 + bx, 40 + bob],
        [61 + bx, 42 + bob], [58 + bx, 40 + bob], [57 + bx, 33 + bob]
      ], 1);
      put(61 + bx, 36 + bob, 2);
      // 光沢ハイライト
      curve([[42 + bx, 31 + bob], [48 + bx, 22 + bob], [54 + bx, 20 + bob]], 1.4, 2);
    }, 2.4);

    // 放水ホースと真鍮ノズル（右に向かって力強く構える）
    layer(() => {
      curve([[32 + bx, 95 + bob], [62 + bx, 96 + bob], [92 + bx, 94 + bob]], 5.5, (x, y) =>
        ((x + y) % 5 === 0) ? 1 : (bayer(x, y) < 0.78 ? 2 : 1));
      // 真鍮ノズル
      poly([
        [89 + bx, 88 + bob], [108 + bx, 89 + bob],
        [108 + bx, 99 + bob], [89 + bx, 100 + bob]
      ], (x, y) => bayer(x, y) < clamp(0.95 - (y - 88 - bob) * 0.06, 0.25, 0.98) ? 2 : 1);
      stroke(98 + bx, 89 + bob, 98 + bx, 99 + bob, 0.9, 1);
      stroke(92 + bx, 91 + bob, 105 + bx, 91 + bob, 0.7, 2);
    }, 2.2);

    // 勢いある水しぶき（ノズル先から泡立つ放水）
    layer(() => {
      const surge = Math.sin(ph * 4) * 3.0;
      const tipX = 139 + surge;
      poly([
        [108 + bx, 91 + bob],
        [124, 83 + bob - surge * 0.3],
        [tipX, 87 + bob],
        [tipX + 3, 94 + bob],
        [tipX - 1, 102 + bob],
        [124, 105 + bob + surge * 0.3],
        [108 + bx, 97 + bob]
      ], (x, y) => {
        const wave = Math.sin((x - f * 3.5) * 0.35) * 0.14;
        return bayer(x, y) < clamp(0.92 + wave - Math.abs(y - (94 + bob)) * 0.015, 0.55, 1.0) ? 2 : 1;
      });
      // 水しぶきの飛沫粒
      for (let i = 0; i < 6; i++) {
        const t = ((f * 2 + i * 8) % 48) / 48;
        const dx = 114 + t * 28;
        const dy = 94 + bob + (i % 2 === 0 ? -1 : 1) * (6 + t * 14);
        ellipse(dx, dy, 3.2 - t * 1.4, 2.4 - t * 1.0, 2);
      }
      // 勢いの筋ライン
      stroke(114, 91 + bob, 130 + surge * 0.4, 89 + bob, 0.55, 1);
      stroke(116, 97 + bob, 132 + surge * 0.4, 98 + bob, 0.55, 1);
    }, 1.8);

    // ホースを握るたくましい両腕とグローブ
    layer(() => {
      curve([[35 + bx, 82 + bob], [31 + bx, 95 + bob], [48 + bx, 96 + bob]], 5.6, (x, y) => coatTone(x, y, 0.4));
      ellipse(50 + bx, 96 + bob, 5.4, 5.0, 1);
      stroke(48 + bx, 93 + bob, 52 + bx, 93 + bob, 0.65, 2);
      curve([[82 + bx, 82 + bob], [86 + bx, 93 + bob], [81 + bx, 96 + bob]], 5.4, (x, y) => coatTone(x, y, 0.36));
      ellipse(80 + bx, 96 + bob, 5.2, 5.0, 1);
      stroke(78 + bx, 93 + bob, 82 + bx, 93 + bob, 0.65, 2);
    }, 2.1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);
    render(f);
    for (let i = 0; i < DIM * DIM; i++) {
      const v = buf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return char_firefighter_hero_mono;
},
function(){
const char_basketball_player_mono = (() => {
  // バスケ選手　12fps・48コマ
  const DIM = 156;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = DIM;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(DIM, DIM);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(DIM * DIM);
  const lay = new Uint8Array(DIM * DIM);
  let x0b = DIM, y0b = DIM, x1b = 0, y1b = 0;

  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function bayer(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  function inkDot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x >= DIM - 3 || y >= DIM - 3 || !c) return;
    buf[y * DIM + x] = c;
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 5 || y < 5 || x >= DIM - 5 || y >= DIM - 5) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    lay[y * DIM + x] = v;
    if (x < x0b) x0b = x;
    if (x > x1b) x1b = x;
    if (y < y0b) y0b = y;
    if (y > y1b) y1b = y;
  }
  function layer(draw, edgeW = 2) {
    x0b = DIM; y0b = DIM; x1b = 0; y1b = 0;
    draw();
    if (x1b < x0b) return;
    const r = Math.ceil(edgeW), r2 = edgeW * edgeW + 0.35;
    for (let y = y0b; y <= y1b; y++) {
      const row = y * DIM;
      for (let x = x0b; x <= x1b; x++) {
        const idx = row + x, v = lay[idx];
        if (!v) continue;
        if (edgeW > 0 && !(lay[idx - 1] && lay[idx + 1] && lay[idx - DIM] && lay[idx + DIM])) {
          for (let dy = -r; dy <= r; dy++) {
            const ty = y + dy;
            if (ty < 3 || ty >= DIM - 3) continue;
            for (let dx = -r; dx <= r; dx++) {
              if (dx * dx + dy * dy > r2) continue;
              const tx = x + dx;
              if (tx >= 3 && tx < DIM - 3 && !lay[ty * DIM + tx]) buf[ty * DIM + tx] = 1;
            }
          }
        }
        buf[idx] = v;
      }
    }
    for (let y = y0b; y <= y1b; y++) lay.fill(0, y * DIM + x0b, y * DIM + x1b + 1);
  }
  function ellipse(cx, cy, rx, ry, col) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= Math.floor(cy + b); y++) {
      const v = (y - cy) / b;
      const sx = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - sx); x <= Math.floor(cx + sx); x++) put(x, y, col);
    }
  }
  function poly(pts, col) {
    let minY = 999, maxY = -999;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    for (let y = Math.ceil(minY - 0.1); y <= Math.floor(maxY + 0.1); y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const ax = pts[j][0], ay = pts[j][1], bx = pts[i][0], by = pts[i][1];
        if ((ay <= sy) !== (by <= sy)) xs.push(ax + (sy - ay) * (bx - ax) / (by - ay));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) put(x, y, col);
      }
    }
  }
  function stroke(x0, y0, x1, y1, r, col) {
    const dist = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= dist; i++) {
      const t = i / dist;
      const x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
      if (r <= 0.6) put(x, y, col);
      else ellipse(x, y, r, r, col);
    }
  }
  function curve(pts, r, col) {
    for (let i = 1; i < pts.length; i++) stroke(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, col);
  }

  function jerseyTone(x, y, l) {
    const h = ((x + y) % 4 + 4) % 4 === 0;
    if (l > 0.85) return 2;
    if (l < 0.18) return 1;
    return (h && l < 0.62) || bayer(x, y) > l + 0.08 ? 1 : 2;
  }
  function ballTone(x, y, cx, cy, rx, ry) {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp(0.18 + 0.82 * Math.max(0, -0.45 * u - 0.55 * v + 0.65 * z), 0.12, 1.0);
    const pebble = ((x & 1) === 0 && (y & 1) === 0) ? -0.14 : 0;
    return bayer(x, y) < l + pebble ? 2 : 1;
  }

  function render(f) {
    // ドリブル周期（48コマで3回テンポよくバウンド！）
    const cyc = ((f % 16) / 16);
    const bounce = Math.abs(Math.sin(cyc * Math.PI)); // 0=床、1=手元
    const hit = Math.max(0, 1 - bounce * 4.5);
    const ballY = Math.round(123 - bounce * 27);
    const sqX = 1 + hit * 0.18;
    const sqY = 1 - hit * 0.18;
    const crouch = Math.round((1 - bounce) * 4.5);
    const handY = Math.round(92 + (1 - bounce) * 14);
    const blink = (f >= 40 && f <= 42);

    // 脚とバッシュ（ハイカットスニーカー）
    layer(() => {
      poly([[46, 114 + crouch * 0.5], [58, 114 + crouch * 0.5], [57, 131], [45, 131]], 2);
      poly([[71, 114 + crouch * 0.5], [83, 114 + crouch * 0.5], [84, 131], [72, 131]], 2);
      // ライン入りハイソックス
      poly([[45, 122], [57, 122], [57, 132], [45, 132]], 2);
      stroke(45, 124, 57, 124, 0.8, 1);
      stroke(45, 127, 57, 127, 0.8, 1);
      poly([[72, 122], [84, 122], [84, 132], [72, 132]], 2);
      stroke(72, 124, 84, 124, 0.8, 1);
      stroke(72, 127, 84, 127, 0.8, 1);
    }, 2);
    layer(() => {
      poly([[37, 131], [59, 131], [59, 141], [35, 141], [35, 135]], (x, y) =>
        y > 138 ? 2 : (jerseyTone(x, y, 0.42)));
      stroke(41, 134, 49, 134, 0.7, 2);
      poly([[71, 131], [93, 131], [94, 135], [94, 141], [71, 141]], (x, y) =>
        y > 138 ? 2 : (jerseyTone(x, y, 0.38)));
      stroke(77, 134, 85, 134, 0.7, 2);
    }, 2.2);

    // バスケのハーフパンツ
    layer(() => {
      poly([
        [41, 98 + crouch], [88, 98 + crouch],
        [91, 118 + crouch * 0.5], [68, 118 + crouch * 0.5],
        [65, 110 + crouch * 0.6], [62, 118 + crouch * 0.5],
        [38, 118 + crouch * 0.5]
      ], (x, y) => jerseyTone(x, y, clamp(0.66 - (x - 38) * 0.008, 0.16, 0.78)));
      // 白いサイドラインと裾ライン
      stroke(42, 100 + crouch, 40, 116 + crouch * 0.5, 1.3, 2);
      stroke(87, 100 + crouch, 89, 116 + crouch * 0.5, 1.3, 2);
      stroke(39, 115 + crouch * 0.5, 61, 115 + crouch * 0.5, 1.0, 2);
      stroke(69, 115 + crouch * 0.5, 90, 115 + crouch * 0.5, 1.0, 2);
    }, 2.2);

    // ユニフォーム（タンク・背番号「7」が映える！）
    layer(() => {
      poly([
        [43, 73 + crouch], [86, 73 + crouch],
        [88, 100 + crouch], [41, 100 + crouch]
      ], (x, y) => jerseyTone(x, y, clamp(0.68 - (x - 42) * 0.008, 0.18, 0.8)));
      // 白い丸襟と脇トリム
      ellipse(64.5, 73 + crouch, 10.5, 5.5, 2);
      ellipse(64.5, 72 + crouch, 7.8, 3.8, (x, y) => bayer(x, y) < 0.96 ? 2 : 1);
      stroke(45, 74 + crouch, 43, 98 + crouch, 1.2, 2);
      stroke(84, 74 + crouch, 86, 98 + crouch, 1.2, 2);
      // 大きくはっきりした白の「7」
      poly([[58, 79 + crouch], [72, 79 + crouch], [72, 83 + crouch], [65, 95 + crouch], [60, 95 + crouch], [66, 83 + crouch], [58, 83 + crouch]], 2);
      // 数字の細い黒縁で際立たせる
      stroke(58, 79 + crouch, 72, 79 + crouch, 0.55, 1);
      stroke(72, 79 + crouch, 65, 95 + crouch, 0.55, 1);
    }, 2.2);

    // 左腕（画面左でバランスを取る）
    layer(() => {
      curve([[42, 77 + crouch], [29, 86 + crouch], [26, 98 + crouch]], 5.2, 2);
      ellipse(26, 99 + crouch, 4.8, 4.5, 2);
    }, 2.1);

    // 頭部（スポーティなツンツン髪＋白ヘアバンド＋元気な笑顔）
    layer(() => {
      ellipse(43, 52 + crouch, 4.8, 5.5, 2);
      ellipse(86, 52 + crouch, 4.8, 5.5, 2);
      ellipse(64.5, 52 + crouch, 21.5, 19.5, (x, y) => {
        const v = (y - (52 + crouch)) / 19.5;
        return bayer(x, y) < (v < -0.25 ? 0.6 : 0.99) ? 2 : 1;
      });
      // スパイキー短髪
      poly([
        [43, 40 + crouch], [40, 26 + crouch], [50, 29 + crouch],
        [54, 16 + crouch], [64, 24 + crouch], [73, 15 + crouch],
        [78, 26 + crouch], [89, 23 + crouch], [86, 40 + crouch]
      ], (x, y) => (x + y) % 5 === 0 ? 2 : 1);
      // 白いヘアバンド
      poly([[42, 37 + crouch], [87, 37 + crouch], [87, 44 + crouch], [42, 44 + crouch]], 2);
      stroke(43, 40 + crouch, 86, 40 + crouch, 0.5, 1);
      // 元気な目と笑顔
      if (blink) {
        curve([[51, 52 + crouch], [56, 50 + crouch], [60, 52 + crouch]], 1.0, 1);
        curve([[69, 52 + crouch], [74, 50 + crouch], [78, 52 + crouch]], 1.0, 1);
      } else {
        for (const ex of [55.5, 73.5]) {
          ellipse(ex, 52 + crouch, 3.8, 4.5, 1);
          ellipse(ex - 0.8, 50.4 + crouch, 1.7, 1.8, 2);
          put(ex + 1.2, 54 + crouch, 2);
        }
      }
      stroke(50, 46 + crouch, 60, 45.5 + crouch, 0.95, 1);
      stroke(69, 45.5 + crouch, 79, 46 + crouch, 0.95, 1);
      // 元気なオープン笑顔
      poly([[58, 60 + crouch], [71, 60 + crouch], [68, 66 + crouch], [61, 66 + crouch]], 1);
      stroke(59, 61.5 + crouch, 70, 61.5 + crouch, 0.8, 2);
    }, 2.2);

    // バスケットボール（立体陰影＋リアルな縫い目＋弾み変形）
    const bcx = 117, brx = 17.5 * sqX, bry = 17.5 * sqY;
    layer(() => {
      ellipse(bcx, ballY, brx, bry, (x, y) => ballTone(x, y, bcx, ballY, brx, bry));
      // 縫い目（縦・横・左右カーブ）
      stroke(bcx, ballY - bry + 1, bcx, ballY + bry - 1, 0.85, 1);
      stroke(bcx - brx + 1, ballY, bcx + brx - 1, ballY, 0.85, 1);
      const ptsL = [], ptsR = [];
      for (let i = -8; i <= 8; i++) {
        const t = i / 8;
        const y = ballY + t * (bry - 2);
        ptsL.push([bcx - brx * 0.56 + Math.abs(t) * Math.abs(t) * 5, y]);
        ptsR.push([bcx + brx * 0.56 - Math.abs(t) * Math.abs(t) * 5, y]);
      }
      curve(ptsL, 0.8, 1);
      curve(ptsR, 0.8, 1);
      // 左上の艶ハイライト弧
      curve([[bcx - 10, ballY - 7], [bcx - 6, ballY - 11], [bcx - 2, ballY - 12]], 0.9, 2);
    }, 2.3);

    // ドリブルする右腕（リストバンド付き）
    layer(() => {
      curve([[87, 77 + crouch], [105, 81 + crouch], [116, handY]], 5.2, 2);
      ellipse(111, handY - 6, 5.2, 3.2, 1);
      stroke(109, handY - 6, 113, handY - 6, 0.55, 2);
      ellipse(117, handY + 2, 6.2, 4.4, 2);
    }, 2.1);

    // バウンドの勢い線（床に着く瞬間）
    if (hit > 0.15) {
      for (let i = -1; i <= 1; i += 2) {
        const lx = bcx + i * 21;
        inkDot(lx, 136, 1); inkDot(lx + i * 2, 134, 1);
        inkDot(lx + i * 4, 132, 1);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);
    render(f);
    for (let i = 0; i < DIM * DIM; i++) {
      const v = buf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return char_basketball_player_mono;
}
]);
