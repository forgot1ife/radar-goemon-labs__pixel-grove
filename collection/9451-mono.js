window.pixelBatch("9451-mono",[
function(){
const char_swimmer_goggles_mono = (() => {
  // 水泳選手　12fps・48コマ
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
  function drop(cx, cy, r) {
    layer(() => {
      poly([[cx, cy - r * 1.5], [cx + r, cy + r * 0.2], [cx, cy + r * 1.1], [cx - r, cy + r * 0.2]], 2);
      ellipse(cx, cy + r * 0.3, r * 0.85, r * 0.85, 2);
    }, 1.5);
  }

  function swimTone(x, y, l) {
    const h = ((x + y) % 5 + 5) % 5 === 0;
    if (l > 0.85) return 2;
    if (l < 0.16) return 1;
    return (h && l < 0.62) || bayer(x, y) > l + 0.06 ? 1 : 2;
  }

  function render(f) {
    const ph = (f / 48) * Math.PI * 2;
    const bounce = Math.round(Math.abs(Math.sin(ph * 2)) * 2.5);
    const bob = -bounce;
    const armAng = ph * 2; // 2回転の準備運動
    const blink = (f >= 24 && f <= 26);

    // 脚と裸足
    layer(() => {
      poly([[58, 114 + bob * 0.4], [71, 114 + bob * 0.4], [71, 134], [58, 134]], 2);
      poly([[85, 114 + bob * 0.4], [98, 114 + bob * 0.4], [98, 134], [85, 134]], 2);
      ellipse(63, 137, 10.5, 5.0, (x, y) => y < 138 ? 2 : 1);
      ellipse(93, 137, 10.5, 5.0, (x, y) => y < 138 ? 2 : 1);
      // 指先ライン
      stroke(57, 137, 57, 139, 0.5, 1);
      stroke(99, 137, 99, 139, 0.5, 1);
    }, 2.2);

    // 両腕（常に外側へ広げながら元気にぐるぐる準備運動！）
    const lx1 = 30 + Math.cos(armAng) * 11;
    const ly1 = 81 + bob + Math.sin(armAng) * 15;
    const rx1 = 126 - Math.cos(armAng) * 11;
    const ry1 = 81 + bob - Math.sin(armAng) * 15;

    // 左腕
    layer(() => {
      const midX = (54 + lx1) * 0.5 - 2;
      const midY = (82 + bob + ly1) * 0.5 - 2;
      curve([[55, 81 + bob], [midX, midY], [lx1, ly1]], 5.5, (x, y) =>
        bayer(x, y) < clamp(0.95 - (y - 70 - bob) * 0.008, 0.65, 1) ? 2 : 1);
      ellipse(lx1, ly1, 5.4, 4.8, 2);
    }, 2.2);

    // 右腕
    layer(() => {
      const midX = (102 + rx1) * 0.5 + 2;
      const midY = (82 + bob + ry1) * 0.5 - 2;
      curve([[101, 81 + bob], [midX, midY], [rx1, ry1]], 5.5, (x, y) =>
        bayer(x, y) < clamp(0.9 - (x - 95) * 0.006, 0.6, 0.98) ? 2 : 1);
      ellipse(rx1, ry1, 5.4, 4.8, 2);
    }, 2.2);

    // 青い競泳水着の胴体（サイドの白いスピードライン）
    layer(() => {
      poly([
        [54, 74 + bob], [102, 74 + bob],
        [100, 120 + bob * 0.4], [83, 122 + bob * 0.4],
        [78, 113 + bob * 0.4], [73, 122 + bob * 0.4],
        [56, 120 + bob * 0.4]
      ], (x, y) => swimTone(x, y, clamp(0.68 - (x - 54) * 0.008 - (y - 74 - bob) * 0.005, 0.16, 0.82)));
      // 白い肩の露出部（丸首周り）
      ellipse(78, 74 + bob, 14, 9.5, 2);
      // 肩ひも
      poly([[56, 73 + bob], [65, 73 + bob], [67, 83 + bob], [58, 83 + bob]], (x, y) => swimTone(x, y, 0.45));
      poly([[91, 73 + bob], [100, 73 + bob], [98, 83 + bob], [89, 83 + bob]], (x, y) => swimTone(x, y, 0.42));
      // 競泳水着の白い縦サイドライン
      poly([[60, 88 + bob], [64, 88 + bob], [64, 118 + bob * 0.4], [60, 118 + bob * 0.4]], 2);
      poly([[92, 88 + bob], [96, 88 + bob], [96, 118 + bob * 0.4], [92, 118 + bob * 0.4]], 2);
      // 胸の小さなスピード波形マーク
      stroke(72, 93 + bob, 78, 90 + bob, 1.0, 2);
      stroke(78, 90 + bob, 84, 93 + bob, 1.0, 2);
    }, 2.3);

    // 頭部（元気な笑顔・スイムキャップ・おでこのゴーグル）
    layer(() => {
      ellipse(55, 54 + bob, 5.0, 5.8, 2);
      ellipse(101, 54 + bob, 5.0, 5.8, 2);
      ellipse(78, 53 + bob, 22.5, 20.5, (x, y) => {
        const v = (y - (53 + bob)) / 20.5;
        return bayer(x, y) < (v < -0.25 ? 0.6 : 0.99) ? 2 : 1;
      });
      // スイムキャップ（滑らかなドーム＋白いセンターライン）
      poly([
        [54, 44 + bob], [56, 26 + bob], [68, 17 + bob],
        [88, 17 + bob], [100, 26 + bob], [102, 44 + bob],
        [78, 41 + bob]
      ], (x, y) => swimTone(x, y, clamp(0.76 - (x - 54) * 0.008 - (y - 17 - bob) * 0.012, 0.2, 0.92)));
      // 中央の白いレーシングストライプ
      poly([[74, 17 + bob], [82, 17 + bob], [82, 41 + bob], [74, 41 + bob]], 2);
      // 艶ハイライト弧
      curve([[61, 26 + bob], [68, 21 + bob], [73, 20 + bob]], 1.1, 2);
      // おでこに乗せた大きなゴーグル（左右レンズ＋ブリッジ＋バンド）
      stroke(54, 38 + bob, 102, 38 + bob, 2.2, 1);
      ellipse(66, 37 + bob, 9.2, 6.2, 1);
      ellipse(66, 37 + bob, 6.4, 3.8, (x, y) => bayer(x, y) < 0.72 ? 2 : 1);
      stroke(62, 35 + bob, 66, 38 + bob, 0.85, 2);
      ellipse(90, 37 + bob, 9.2, 6.2, 1);
      ellipse(90, 37 + bob, 6.4, 3.8, (x, y) => bayer(x, y) < 0.66 ? 2 : 1);
      stroke(86, 35 + bob, 90, 38 + bob, 0.85, 2);
      // ノーズブリッジ
      stroke(75, 37 + bob, 81, 37 + bob, 1.5, 2);
      // 元気な目
      if (blink) {
        curve([[64, 54 + bob], [69, 52 + bob], [73, 54 + bob]], 1.0, 1);
        curve([[83, 54 + bob], [87, 52 + bob], [92, 54 + bob]], 1.0, 1);
      } else {
        for (const ex of [69, 87]) {
          ellipse(ex, 54 + bob, 3.9, 4.6, 1);
          ellipse(ex - 0.8, 52.4 + bob, 1.7, 1.8, 2);
          put(ex + 1.2, 56 + bob, 2);
        }
      }
      // 明るいオープン笑顔
      poly([[71, 63 + bob], [85, 63 + bob], [82, 69 + bob], [74, 69 + bob]], 1);
      stroke(72, 64.5 + bob, 84, 64.5 + bob, 0.8, 2);
    }, 2.3);

    // きらめく水滴が左右で弾ける
    const d1 = ((f % 24) / 24);
    drop(26 - d1 * 6, 44 - Math.sin(d1 * Math.PI) * 14, 3.8 - d1 * 1.4);
    const d2 = (((f + 12) % 24) / 24);
    drop(130 + d2 * 6, 46 - Math.sin(d2 * Math.PI) * 12, 3.5 - d2 * 1.2);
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
return char_swimmer_goggles_mono;
},
function(){
const char_musician_guitar_mono = (() => {
  // ギター弾き　12fps・48コマ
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
  function noteEighth(cx, cy) {
    layer(() => {
      ellipse(cx - 2, cy + 5, 4.0, 3.0, 1);
      stroke(cx + 1.5, cy + 4, cx + 1.5, cy - 8, 1.3, 1);
      curve([[cx + 1.5, cy - 8], [cx + 7.5, cy - 4], [cx + 6.5, cy + 1]], 1.2, 1);
    }, 1.5);
  }
  function notePair(cx, cy) {
    layer(() => {
      ellipse(cx - 6, cy + 5, 3.6, 2.8, 1);
      ellipse(cx + 5, cy + 3, 3.6, 2.8, 1);
      stroke(cx - 3, cy + 4, cx - 3, cy - 7, 1.2, 1);
      stroke(cx + 8, cy + 2, cx + 8, cy - 9, 1.2, 1);
      stroke(cx - 3, cy - 7, cx + 8, cy - 9, 2.0, 1);
    }, 1.5);
  }

  function jacketTone(x, y, l) {
    const h = ((x + y) % 5 + 5) % 5 === 0;
    if (l > 0.85) return 2;
    if (l < 0.2) return 1;
    return (h && l < 0.6) || bayer(x, y) > l + 0.06 ? 1 : 2;
  }
  function woodTone(x, y, l) {
    const grain = Math.sin((y + x * 0.5) * 0.45) > 0.68;
    if (grain && l < 0.86) return 1;
    return bayer(x, y) < clamp(l, 0.22, 0.96) ? 2 : 1;
  }
  function hatTone(x, y, l) {
    const h1 = ((x + y) % 4 + 4) % 4 === 0;
    const h2 = ((x - y) % 4 + 4) % 4 === 0;
    if (l > 0.85) return 2;
    if (l < 0.16) return 1;
    return (h1 || (l < 0.42 && h2) || bayer(x, y) > l) ? 1 : 2;
  }

  function render(f) {
    const ph = (f / 48) * Math.PI * 2;
    const sway = Math.sin(ph) * 3.0;
    const bob = Math.round(Math.abs(Math.sin(ph * 2)) * 2.0);
    const strum = Math.sin(ph * 8) * 5.0; // リズミカルなストローク

    // ズボンと革靴（片足でリズムタップ）
    const tapR = Math.max(0, Math.sin(ph * 4)) * 2.8;
    layer(() => {
      poly([[50, 114 + bob * 0.3], [67, 114 + bob * 0.3], [66, 134], [49, 134]], (x, y) =>
        hatTone(x, y, 0.34));
      poly([[73, 114 + bob * 0.3], [90, 114 + bob * 0.3], [91, 134], [74, 134]], (x, y) =>
        hatTone(x, y, 0.3));
    }, 2);
    layer(() => {
      ellipse(56, 137, 10.5, 5.4, (x, y) => y < 135 ? (bayer(x, y) < 0.6 ? 2 : 1) : 1);
      ellipse(85, 137 - tapR, 10.5, 5.4, (x, y) => y < 135 - tapR ? (bayer(x, y) < 0.6 ? 2 : 1) : 1);
    }, 2.2);

    // ジャケットと白Tシャツ
    layer(() => {
      poly([
        [43, 76 + bob], [96, 76 + bob],
        [98, 119 + bob * 0.4], [41, 119 + bob * 0.4]
      ], (x, y) => jacketTone(x, y, clamp(0.68 - (x - 42) * 0.007, 0.2, 0.82)));
      // インナー白Tシャツ
      poly([[60, 76 + bob], [80, 76 + bob], [79, 112 + bob], [61, 112 + bob]], 2);
      // 襟・ジャケット合わせ
      poly([[53, 76 + bob], [62, 76 + bob], [62, 114 + bob], [50, 104 + bob]], (x, y) => jacketTone(x, y, 0.48));
      poly([[78, 76 + bob], [87, 76 + bob], [89, 104 + bob], [78, 114 + bob]], (x, y) => jacketTone(x, y, 0.42));
      stroke(61, 77 + bob, 61, 115 + bob, 0.8, 1);
      stroke(79, 77 + bob, 79, 115 + bob, 0.8, 1);
    }, 2.3);

    // 頭部（笑顔で目を閉じて歌う表情）
    layer(() => {
      ellipse(46 + sway, 56 + bob, 4.6, 5.4, 2);
      ellipse(94 + sway, 56 + bob, 4.6, 5.4, 2);
      ellipse(70 + sway, 55 + bob, 22.0, 20.0, (x, y) => {
        const v = (y - (55 + bob)) / 20;
        return bayer(x, y) < (v < -0.22 ? 0.56 : 0.99) ? 2 : 1;
      });
      // 横髪
      poly([[47 + sway, 46 + bob], [54 + sway, 46 + bob], [52 + sway, 62 + bob], [46 + sway, 58 + bob]], 1);
      poly([[86 + sway, 46 + bob], [93 + sway, 46 + bob], [94 + sway, 58 + bob], [88 + sway, 62 + bob]], 1);
      // 音楽を楽しむにっこり閉じ目
      curve([[57 + sway, 55 + bob], [62 + sway, 52 + bob], [66 + sway, 55 + bob]], 1.0, 1);
      curve([[74 + sway, 55 + bob], [78 + sway, 52 + bob], [83 + sway, 55 + bob]], 1.0, 1);
      // 頬と微笑み
      stroke(54 + sway, 60 + bob, 56 + sway, 62 + bob, 0.45, 1);
      stroke(84 + sway, 60 + bob, 86 + sway, 62 + bob, 0.45, 1);
      curve([[64 + sway, 64 + bob], [70 + sway, 68 + bob], [76 + sway, 64 + bob]], 0.95, 1);
    }, 2.2);

    // おしゃれな中折れハット（フェドーラ）
    layer(() => {
      // つば
      ellipse(70 + sway, 42 + bob, 32, 9.5, (x, y) =>
        hatTone(x, y, y < 42 + bob ? 0.5 : 0.18));
      // クラウン
      poly([
        [49 + sway, 41 + bob], [52 + sway, 23 + bob],
        [63 + sway, 18 + bob], [70 + sway, 21 + bob],
        [77 + sway, 18 + bob], [88 + sway, 23 + bob], [91 + sway, 41 + bob]
      ], (x, y) => hatTone(x, y, clamp(0.72 - (x - 49 - sway) * 0.008 - (y - 18 - bob) * 0.012, 0.18, 0.85)));
      // リボン帯
      poly([[49 + sway, 36 + bob], [91 + sway, 36 + bob], [91 + sway, 42 + bob], [49 + sway, 42 + bob]], 1);
      stroke(51 + sway, 39 + bob, 89 + sway, 39 + bob, 0.65, 2);
      // トップハイライト
      curve([[55 + sway, 26 + bob], [63 + sway, 21 + bob], [72 + sway, 22 + bob]], 1.0, 2);
    }, 2.3);

    // アコースティックギター（胸前に斜めに抱える）
    layer(() => {
      // ギターのネック（右上へ伸びる）
      stroke(80, 96 + bob, 126, 70 + bob, 3.6, (x, y) => ((x + y) % 5 === 0) ? 1 : 2);
      // フレット線
      for (let i = 1; i <= 5; i++) {
        const t = i / 6;
        const fx = 84 + (120 - 84) * t, fy = 94 + bob + (73 - 94) * t;
        stroke(fx - 1.5, fy - 2.6, fx + 1.5, fy + 2.6, 0.55, 1);
      }
      // ヘッドストックとペグ
      poly([[122, 66 + bob], [136, 61 + bob], [140, 69 + bob], [126, 75 + bob]], 1);
      for (let i = 0; i < 3; i++) {
        put(126 + i * 3.5, 62 + bob - i * 1.4, 2);
        put(130 + i * 3.5, 73 + bob - i * 1.4, 2);
      }
      // ギターのボディ（ひょうたん型）
      ellipse(62, 108 + bob, 18.0, 14.5, (x, y) => woodTone(x, y, clamp(0.94 - (y - 96 - bob) * 0.012, 0.4, 0.98)));
      ellipse(79, 98 + bob, 13.0, 11.5, (x, y) => woodTone(x, y, clamp(0.92 - (y - 88 - bob) * 0.012, 0.4, 0.98)));
      // サウンドホールとロゼット
      ellipse(74, 100 + bob, 7.6, 7.6, 2);
      ellipse(74, 100 + bob, 5.8, 5.8, 1);
      // 木製ブリッジ
      poly([[52, 109 + bob], [59, 104 + bob], [62, 109 + bob], [55, 114 + bob]], 1);
      // 細い弦（3本くっきり）
      for (let s = -1; s <= 1; s++) {
        stroke(56 + s, 110 + bob + s * 1.5, 123 + s * 0.5, 69 + bob + s * 1.5, 0.35, 1);
      }
    }, 2.3);

    // 演奏する両手（右手で軽快にストローク！）
    layer(() => {
      // ネックを握る手（画面右）
      curve([[95, 80 + bob], [107, 86 + bob], [104, 83 + bob]], 4.8, (x, y) => jacketTone(x, y, 0.48));
      ellipse(104, 82 + bob, 4.8, 4.2, 2);
      // 弦を弾く手（画面左・上下にストローク）
      curve([[44, 82 + bob], [48, 99 + bob], [68, 98 + bob + strum * 0.6]], 5.0, (x, y) => jacketTone(x, y, 0.54));
      ellipse(68, 98 + bob + strum, 4.8, 4.2, 2);
    }, 2.1);

    // 弦の震えライン
    if (Math.abs(strum) > 2.2) {
      inkDot(66, 87 + bob, 1); inkDot(69, 86 + bob, 1);
      inkDot(79, 113 + bob, 1); inkDot(82, 112 + bob, 1);
    }

    // 音符が楽しく浮かび上がる
    const n1 = ((f % 48) / 48);
    noteEighth(Math.round(28 + Math.sin(n1 * Math.PI * 2) * 5), Math.round(74 - n1 * 40));
    const n2 = (((f + 24) % 48) / 48);
    notePair(Math.round(122 + Math.sin(n2 * Math.PI * 2) * 5), Math.round(52 - n2 * 26));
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
return char_musician_guitar_mono;
},
function(){
const mon_pink_slime_mono = (() => {
  // 桃色スライム　12fps・48コマ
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
  function heart(cx, cy, s) {
    if (s < 3.5) return;
    layer(() => {
      ellipse(cx - s * 0.48, cy - s * 0.28, s * 0.52, s * 0.52, 2);
      ellipse(cx + s * 0.48, cy - s * 0.28, s * 0.52, s * 0.52, 2);
      poly([[cx - s * 0.96, cy - s * 0.1], [cx + s * 0.96, cy - s * 0.1], [cx, cy + s * 0.95]], 2);
      // 淡い網点チークテクスチャ
      ellipse(cx + s * 0.18, cy + s * 0.1, s * 0.45, s * 0.42, (x, y) => bayer(x, y) < 0.72 ? 2 : 1);
      // 左上の白つや
      put(cx - s * 0.52, cy - s * 0.42, 2);
    }, 1.8);
  }

  function render(f) {
    // ぷよんと弾む48コマ（2回元気にジャンプ＋ぷるぷる余韻）
    const cyc = (f % 24) / 24;
    let jump = 0, sx = 1, sy = 1;
    if (cyc < 0.22) {
      // ぎゅっと溜め
      const p = Math.sin((cyc / 0.22) * Math.PI);
      sx = 1 + p * 0.14;
      sy = 1 - p * 0.14;
    } else if (cyc < 0.72) {
      // ぽよんとジャンプ
      const t = (cyc - 0.22) / 0.5;
      jump = Math.sin(t * Math.PI) * 18;
      const st = Math.sin(t * Math.PI * 2);
      sx = 1 - st * 0.08;
      sy = 1 + st * 0.1;
    } else {
      // 着地ぷるん
      const t = (cyc - 0.72) / 0.28;
      const w = Math.sin(t * Math.PI * 2) * (1 - t);
      sx = 1 + w * 0.12;
      sy = 1 - w * 0.12;
    }
    const baseY = 136 - jump;
    const cx = 78;
    const rx = 50 * sx;
    const ry = 41 * sy;
    const cy = baseY - ry;
    const blink = (f >= 38 && f <= 40);

    // ぷっくりした桃色スライム本体（しずく型・淡い網点＆つやつや白ハイライト）
    layer(() => {
      for (let y = Math.floor(cy - ry * 1.18); y <= Math.ceil(baseY + 2); y++) {
        const v = (y - cy) / ry; // -1.18 .. +1
        if (v < -1.15 || v > 1.02) continue;
        // 上はやや丸くすぼまり、下はぽってり広がるスライムシルエット
        let wFactor = Math.sqrt(Math.max(0, 1 - v * v));
        if (v < 0) wFactor *= 1 + v * 0.18;
        else wFactor *= 1 + v * 0.14;
        // 平たい底面丸み
        if (v > 0.78) wFactor *= Math.sqrt(Math.max(0, 1 - ((v - 0.78) / 0.24) * ((v - 0.78) / 0.24)));
        const halfW = rx * wFactor;
        for (let x = Math.ceil(cx - halfW); x <= Math.floor(cx + halfW); x++) {
          const u = (x - cx) / rx;
          // 球面風ライティング＋ぷるぷる底影
          const rimShadow = v > 0.52 ? (v - 0.52) * 0.95 : 0;
          const sideShadow = u > 0.3 ? (u - 0.3) * 0.42 : 0;
          const light = clamp(0.9 - rimShadow - sideShadow + (v < -0.2 && u < 0 ? 0.14 : 0), 0.22, 0.98);
          put(x, y, bayer(x, y) < light ? 2 : 1);
        }
      }
      // つやつやの大きな白いゼリーハイライト（左上）
      curve([
        [cx - rx * 0.62, cy + ry * 0.12],
        [cx - rx * 0.58, cy - ry * 0.38],
        [cx - rx * 0.28, cy - ry * 0.74]
      ], 4.2, 2);
      ellipse(cx - rx * 0.62, cy + ry * 0.32, 3.6, 3.2, 2);
      // ぷるぷる感の薄い反射点（右下）
      ellipse(cx + rx * 0.52, cy + ry * 0.42, 4.2, 2.2, 2);

      // ぱっちり可愛い目と小さな口
      const eyeY = cy + ry * 0.18;
      if (blink) {
        curve([[cx - 22 * sx, eyeY], [cx - 15 * sx, eyeY - 4], [cx - 9 * sx, eyeY]], 1.4, 1);
        curve([[cx + 9 * sx, eyeY], [cx + 15 * sx, eyeY - 4], [cx + 22 * sx, eyeY]], 1.4, 1);
      } else {
        for (const ex of [cx - 16 * sx, cx + 16 * sx]) {
          ellipse(ex, eyeY, 6.2, 7.6, 1);
          ellipse(ex - 1.8, eyeY - 2.6, 2.5, 2.8, 2);
          put(ex + 2.0, eyeY + 2.8, 2);
        }
      }
      // ほっぺの淡い斜線チーク
      for (const chx of [cx - 29 * sx, cx + 24 * sx]) {
        stroke(chx, eyeY + 8, chx + 2, eyeY + 12, 0.75, 1);
        stroke(chx + 4, eyeY + 8, chx + 6, eyeY + 12, 0.75, 1);
      }
      // にっこり「ω」口
      curve([[cx - 7, eyeY + 9], [cx - 3.5, eyeY + 13], [cx, eyeY + 9.5]], 1.1, 1);
      curve([[cx, eyeY + 9.5], [cx + 3.5, eyeY + 13], [cx + 7, eyeY + 9]], 1.1, 1);
    }, 2.6);

    // 頭に乗った小さな白い花飾り＋緑の葉っぱ（1拍遅れて可愛く揺れる）
    const fLag = Math.sin(((f - 3) / 24) * Math.PI * 2) * 3.0;
    const fx = cx + 4 + fLag * 0.4;
    const fy = cy - ry * 1.12;
    // 葉っぱ（2枚・細かい斜線ハッチング）
    layer(() => {
      poly([
        [fx - 4, fy + 8], [fx - 22, fy + 1 + fLag * 0.4],
        [fx - 26, fy + 10 + fLag * 0.4], [fx - 10, fy + 14]
      ], (x, y) => ((x + y) % 4 === 0) ? 1 : (bayer(x, y) < 0.78 ? 2 : 1));
      stroke(fx - 5, fy + 9, fx - 21, fy + 6 + fLag * 0.3, 0.65, 1);
      poly([
        [fx + 4, fy + 8], [fx + 22, fy + 1 - fLag * 0.4],
        [fx + 26, fy + 10 - fLag * 0.4], [fx + 10, fy + 14]
      ], (x, y) => ((x - y) % 4 === 0) ? 1 : (bayer(x, y) < 0.7 ? 2 : 1));
      stroke(fx + 5, fy + 9, fx + 21, fy + 6 - fLag * 0.3, 0.65, 1);
    }, 2.0);
    // 5枚の花びら（真っ白で可憐！）
    layer(() => {
      for (let i = 0; i < 5; i++) {
        const a = -Math.PI / 2 + (i / 5) * Math.PI * 2 + fLag * 0.04;
        const px = fx + Math.cos(a) * 10.5;
        const py = fy + Math.sin(a) * 8.5;
        ellipse(px, py, 7.2, 6.2, (x, y) => bayer(x, y) < 0.94 ? 2 : 1);
      }
      // 花芯（細かい網点ドット）
      ellipse(fx, fy, 6.2, 5.2, 1);
      ellipse(fx, fy, 4.4, 3.6, (x, y) => bayer(x, y) < 0.65 ? 2 : 1);
    }, 2.0);

    // ぽよんと飛ぶ小さなハート光
    const hp = ((f % 48) / 48);
    const hWave = Math.sin(hp * Math.PI);
    if (hWave > 0.25) {
      const hx = Math.round(27 - hWave * 5);
      const hy = Math.round(62 - hp * 36);
      heart(hx, hy, 5.5 + hWave * 6.5);
    }
    const hp2 = (((f + 24) % 48) / 48);
    const hWave2 = Math.sin(hp2 * Math.PI);
    if (hWave2 > 0.35) {
      heart(Math.round(130 + hWave2 * 3), Math.round(70 - hp2 * 34), 4.5 + hWave2 * 5.0);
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
return mon_pink_slime_mono;
},
function(){
const mon_orc_club_mono = (() => {
  // オークの歩兵　12fps・48コマ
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

  function orcSkin(x, y, l) {
    if (l > 0.88) return 2;
    return bayer(x, y) < clamp(l, 0.25, 0.94) ? 2 : 1;
  }
  function vestTone(x, y, l) {
    const h = ((x + y) % 5 + 5) % 5 === 0;
    const h2 = ((x - y) % 5 + 5) % 5 === 0;
    if (l < 0.16) return 1;
    return (h || (l < 0.36 && h2) || bayer(x, y) > l) ? 1 : 2;
  }
  function barkTone(x, y, l) {
    const g = ((x - Math.floor(y / 3)) % 5 + 5) % 5 === 0;
    if (g && l < 0.85) return 1;
    return bayer(x, y) < clamp(l, 0.2, 0.9) ? 2 : 1;
  }

  function render(f) {
    const ph = (f / 48) * Math.PI * 2;
    const breath = Math.round(Math.sin(ph * 2) * 2.5);
    const bob = breath;
    // トントンと肩を叩くこん棒サイクル
    const tap = Math.max(0, Math.sin(ph * 2 - 0.3));
    const clubSwing = tap * 9.0;

    // 脚と革のブーツ
    layer(() => {
      poly([[42, 114 + bob * 0.3], [59, 114 + bob * 0.3], [59, 130], [42, 130]], (x, y) =>
        orcSkin(x, y, 0.65));
      poly([[75, 114 + bob * 0.3], [92, 114 + bob * 0.3], [92, 130], [75, 130]], (x, y) =>
        orcSkin(x, y, 0.6));
    }, 2);
    layer(() => {
      poly([[37, 126], [60, 126], [60, 141], [35, 141], [35, 134]], (x, y) => vestTone(x, y, 0.36));
      stroke(40, 131, 56, 131, 0.8, 2);
      poly([[74, 126], [97, 126], [99, 134], [99, 141], [74, 141]], (x, y) => vestTone(x, y, 0.32));
      stroke(78, 131, 94, 131, 0.8, 2);
    }, 2.2);

    // たくましい胴体と革のベスト
    layer(() => {
      poly([
        [36, 74 + bob], [98, 74 + bob],
        [100, 116 + bob * 0.4], [34, 116 + bob * 0.4]
      ], (x, y) => orcSkin(x, y, clamp(0.78 - (x - 36) * 0.008, 0.32, 0.88)));
      // 革のベスト（前開き＋白いひも留め）
      poly([[36, 74 + bob], [59, 74 + bob], [59, 108 + bob * 0.6], [35, 108 + bob * 0.6]], (x, y) =>
        vestTone(x, y, clamp(0.54 - (y - 74 - bob) * 0.008, 0.16, 0.68)));
      poly([[75, 74 + bob], [98, 74 + bob], [99, 108 + bob * 0.6], [75, 108 + bob * 0.6]], (x, y) =>
        vestTone(x, y, clamp(0.48 - (y - 74 - bob) * 0.008, 0.14, 0.62)));
      // ベストのひも閉じ
      stroke(59, 86 + bob, 75, 86 + bob, 0.9, 2);
      stroke(59, 95 + bob, 75, 95 + bob, 0.9, 2);
      // 頑丈なベルトと鉄バックル・腰布
      poly([[34, 104 + bob * 0.5], [100, 104 + bob * 0.5], [100, 113 + bob * 0.5], [34, 113 + bob * 0.5]], 1);
      poly([[60, 103 + bob * 0.5], [74, 103 + bob * 0.5], [74, 114 + bob * 0.5], [60, 114 + bob * 0.5]], 2);
      poly([[63, 105.5 + bob * 0.5], [71, 105.5 + bob * 0.5], [71, 111.5 + bob * 0.5], [63, 111.5 + bob * 0.5]], 1);
      poly([[56, 113 + bob * 0.5], [78, 113 + bob * 0.5], [81, 126 + bob * 0.3], [67, 122 + bob * 0.3], [53, 126 + bob * 0.3]], (x, y) =>
        vestTone(x, y, 0.42));
    }, 2.4);

    // 左腕（画面左で力強く構える）
    layer(() => {
      curve([[35, 79 + bob], [24, 96 + bob], [29, 113 + bob]], 7.5, (x, y) =>
        orcSkin(x, y, clamp(0.84 - (x - 20) * 0.015, 0.42, 0.92)));
      ellipse(28, 107 + bob, 7.2, 4.0, (x, y) => vestTone(x, y, 0.3));
      ellipse(31, 115 + bob, 6.8, 6.0, (x, y) => orcSkin(x, y, 0.8));
      stroke(27, 115 + bob, 34, 115 + bob, 0.65, 1);
    }, 2.2);

    // 頭部（尖った耳・太い眉・鋭い牙・ちょんまげ）
    layer(() => {
      // 尖ったオーク耳（切り込み付き）
      poly([[46, 48 + bob], [27, 41 + bob], [31, 52 + bob], [45, 58 + bob]], (x, y) => orcSkin(x, y, 0.78));
      poly([[88, 48 + bob], [107, 41 + bob], [103, 52 + bob], [89, 58 + bob]], (x, y) => orcSkin(x, y, 0.68));
      // ちょんまげ
      poly([[61, 28 + bob], [58, 14 + bob], [74, 14 + bob], [77, 22 + bob], [73, 28 + bob]], 1);
      stroke(63, 24 + bob, 72, 24 + bob, 1.0, 2);
      // いかつい四角めの頭
      ellipse(67, 52 + bob, 22.5, 21.0, (x, y) => {
        const v = (y - (52 + bob)) / 21;
        return orcSkin(x, y, clamp(0.88 - (x - 46) * 0.008 - Math.max(0, v) * 0.14, 0.38, 0.95));
      });
      // いかつい眉と鋭い目
      for (const ex of [56, 78]) {
        ellipse(ex, 50 + bob, 4.0, 4.2, 1);
        put(ex - 0.8, 48.8 + bob, 2);
      }
      poly([[49, 43 + bob], [63, 46 + bob], [62, 49 + bob], [49, 47 + bob]], 1);
      poly([[71, 46 + bob], [85, 43 + bob], [85, 47 + bob], [72, 49 + bob]], 1);
      // ブタっぽい力強い鼻
      ellipse(67, 56 + bob, 6.2, 4.0, (x, y) => orcSkin(x, y, 0.56));
      put(64.5, 56.5 + bob, 1); put(69.5, 56.5 + bob, 1);
      // 迫力の下顎と2本の白い牙！
      curve([[53, 66 + bob], [67, 63 + bob], [81, 66 + bob]], 1.4, 1);
      poly([[55, 67 + bob], [59, 58 + bob], [63, 66 + bob]], 2);
      poly([[71, 66 + bob], [75, 58 + bob], [79, 67 + bob]], 2);
    }, 2.4);

    // 太い木のこん棒（肩に担いでトントン叩く）
    const topX = 128 + clubSwing * 0.65;
    const topY = 23 + bob * 0.5 + clubSwing * 0.25;
    layer(() => {
      // こん棒本体（太くなる木製バット）
      poly([
        [102, 102 + bob], [112, 104 + bob],
        [topX + 12, topY + 6], [topX + 8, topY - 4],
        [topX - 8, topY - 2], [topX - 10, topY + 12]
      ], (x, y) => barkTone(x, y, clamp(0.76 - (x - 104) * 0.009, 0.2, 0.86)));
      // 鉄のバンド
      stroke(topX - 5, topY + 18, topX + 9, topY + 23, 2.0, 1);
      // ゴツい鉄のトゲ（スタッズ）
      poly([[topX - 8, topY + 6], [topX - 18, topY + 2], [topX - 10, topY + 14]], 2);
      poly([[topX + 10, topY + 2], [topX + 20, topY - 2], [topX + 12, topY + 12]], 2);
      poly([[topX - 2, topY + 28], [topX - 12, topY + 26], [topX - 4, topY + 36]], 2);
      poly([[topX + 5, topY + 36], [topX + 15, topY + 38], [topX + 3, topY + 44]], 2);
      // 握り巻布
      stroke(102, 98 + bob, 111, 101 + bob, 2.5, 1);
    }, 2.4);

    // こん棒を握る右腕
    layer(() => {
      curve([[96, 79 + bob], [111, 91 + bob], [107, 101 + bob]], 7.2, (x, y) =>
        orcSkin(x, y, clamp(0.78 - (x - 96) * 0.014, 0.36, 0.88)));
      ellipse(106, 100 + bob, 7.2, 6.2, (x, y) => orcSkin(x, y, 0.78));
      stroke(102, 98 + bob, 110, 98 + bob, 0.65, 1);
      stroke(102, 101 + bob, 110, 101 + bob, 0.65, 1);
    }, 2.2);

    // トントンと肩に触れる時のインパクト線
    if (tap < 0.25) {
      inkDot(104, 62 + bob, 1); inkDot(107, 59 + bob, 1);
      inkDot(110, 64 + bob, 1); inkDot(113, 62 + bob, 1);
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
return mon_orc_club_mono;
},
function(){
const mon_zombie_walker_mono = (() => {
  // よぼよぼゾンビ　12fps・48コマ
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

  function paleSkin(x, y, l) {
    const blotch = ((x * 3 + y * 5) % 11 === 0) ? -0.14 : 0;
    return bayer(x, y) < clamp(l + blotch, 0.34, 0.96) ? 2 : 1;
  }
  function ragTone(x, y, l) {
    const h = ((x + y) % 5 + 5) % 5 === 0;
    const h2 = ((x - y) % 5 + 5) % 5 === 0;
    if (l < 0.14) return 1;
    return (h || (l < 0.36 && h2) || bayer(x, y) > l) ? 1 : 2;
  }

  function render(f) {
    const ph = (f / 48) * Math.PI * 2;
    const shamble = Math.sin(ph) * 4.0;
    const stepL = Math.max(0, Math.sin(ph * 2)) * 5.0;
    const stepR = Math.max(0, -Math.sin(ph * 2)) * 5.0;
    const bob = Math.round(Math.abs(Math.sin(ph * 2)) * 3.0);
    const armBob = Math.sin(ph * 2 + 0.5) * 4.5;

    // 奥の腕（やや高め＆前方へ伸ばして2本をくっきり分離！）
    layer(() => {
      curve([
        [78 + shamble * 0.4, 77 + bob],
        [102, 72 + bob - armBob * 0.45],
        [124, 74 + bob - armBob * 0.8]
      ], 4.8, (x, y) => ragTone(x, y, 0.34));
      ellipse(127, 78 + bob - armBob * 0.8, 5.0, 4.2, (x, y) => paleSkin(x, y, 0.78));
      stroke(128, 81 + bob - armBob * 0.8, 130, 85 + bob - armBob * 0.8, 0.85, 1);
    }, 2.1);

    // ぎこちなく一歩ずつ足踏みするボロボロズボンと靴
    layer(() => {
      poly([[44, 112 + bob * 0.3], [60, 112 + bob * 0.3], [57, 134 - stepL], [41, 134 - stepL]], (x, y) =>
        ragTone(x, y, 0.32));
      // 膝の継ぎ当てパッチ
      poly([[44, 120 - stepL * 0.5], [53, 120 - stepL * 0.5], [53, 127 - stepL * 0.5], [44, 127 - stepL * 0.5]], 2);
      stroke(44, 120 - stepL * 0.5, 53, 127 - stepL * 0.5, 0.5, 1);
      ellipse(51, 136 - stepL, 11.0, 5.4, 1);
      stroke(45, 134 - stepL, 54, 134 - stepL, 0.7, 2);
    }, 2.1);
    layer(() => {
      poly([[68, 112 + bob * 0.3], [84, 112 + bob * 0.3], [87, 134 - stepR], [72, 134 - stepR]], (x, y) =>
        ragTone(x, y, 0.28));
      ellipse(82, 136 - stepR, 11.0, 5.4, 1);
      stroke(76, 134 - stepR, 85, 134 - stepR, 0.7, 2);
    }, 2.1);

    // ボロボロのジャケット（猫背の丸い肩・ギザギザ裾・包帯）
    layer(() => {
      poly([
        [49 + shamble * 0.5, 72 + bob], [66 + shamble * 0.4, 70 + bob],
        [88 + shamble * 0.4, 75 + bob],
        [92, 96 + bob * 0.6], [89, 114 + bob * 0.4], [80, 121 + bob * 0.4],
        [73, 111 + bob * 0.4], [65, 122 + bob * 0.4],
        [57, 113 + bob * 0.4], [48, 121 + bob * 0.4],
        [40, 112 + bob * 0.4], [41 + shamble * 0.3, 90 + bob * 0.7]
      ], (x, y) => ragTone(x, y, clamp(0.56 - (x - 42) * 0.008, 0.14, 0.7)));
      // 破れ口からのぞくシャツとあばら包帯
      poly([[59 + shamble * 0.3, 75 + bob], [74 + shamble * 0.3, 75 + bob], [72, 108 + bob], [60, 108 + bob]], (x, y) =>
        ((y - bob) % 5 === 0) ? 1 : 2);
      // 曲がったネクタイ
      poly([[65 + shamble * 0.3, 75 + bob], [69 + shamble * 0.3, 75 + bob], [71, 95 + bob], [66, 99 + bob], [63, 93 + bob]], 1);
      // 襟の綻びハイライト
      stroke(49 + shamble * 0.4, 74 + bob, 57 + shamble * 0.3, 88 + bob, 1.0, 2);
      stroke(82 + shamble * 0.4, 76 + bob, 75 + shamble * 0.3, 88 + bob, 1.0, 2);
    }, 2.3);

    // 頭部（かしげた首・くぼんだ目・縫い傷・ゆるい歯）
    const hx = 68 + shamble * 0.8;
    const hy = 48 + bob;
    layer(() => {
      // 青白い頭蓋骨風の丸い頭
      ellipse(hx, hy, 22.5, 22.0, (x, y) => {
        const u = (x - hx) / 22.5, v = (y - hy) / 22;
        return paleSkin(x, y, clamp(0.86 - u * 0.16 - v * 0.1, 0.36, 0.96));
      });
      // ぼさぼさ薄毛の房
      poly([[hx - 19, hy - 8], [hx - 16, hy - 25], [hx - 7, hy - 20], [hx + 1, hy - 28], [hx + 9, hy - 20], [hx + 18, hy - 24], [hx + 21, hy - 9]], 1);
      // 額の縫い傷（ステッチ）
      curve([[hx - 12, hy - 10], [hx - 3, hy - 13], [hx + 3, hy - 8]], 0.75, 1);
      stroke(hx - 9, hy - 13, hx - 7, hy - 8, 0.55, 1);
      stroke(hx - 2, hy - 14, hx - 2, hy - 9, 0.55, 1);
      // 左右非対称のくぼんだ眼窩（ゾンビらしさ満点！）
      ellipse(hx - 7, hy - 1, 6.2, 6.5, 1);
      ellipse(hx - 6.5, hy - 1, 3.6, 3.8, 2);
      ellipse(hx - 5.5, hy - 0.5, 1.4, 1.4, 1);
      ellipse(hx + 10, hy + 1, 5.2, 5.0, 1);
      ellipse(hx + 10, hy + 1, 2.2, 2.0, 2);
      put(hx + 10.6, hy + 1.2, 1);
      // 頬のひび・縫合跡
      stroke(hx - 15, hy + 9, hx - 7, hy + 7, 0.6, 1);
      stroke(hx - 12, hy + 6, hx - 12, hy + 11, 0.5, 1);
      // あんぐり歪んだ口と欠けた歯
      poly([[hx - 7, hy + 12], [hx + 12, hy + 11], [hx + 10, hy + 19], [hx - 5, hy + 18]], 1);
      ellipse(hx - 1, hy + 13, 2.0, 2.2, 2);
      ellipse(hx + 5, hy + 17, 2.0, 2.0, 2);
    }, 2.4);

    // 手前の腕（やや低めで奥の腕との間に隙間をくっきり見せる！）
    layer(() => {
      curve([
        [49 + shamble * 0.4, 83 + bob],
        [78, 93 + bob + armBob * 0.45],
        [106, 97 + bob + armBob * 0.85]
      ], 5.2, (x, y) => ragTone(x, y, clamp(0.56 - (x - 49) * 0.008, 0.2, 0.66)));
      // 破れた袖口
      stroke(95, 91 + bob + armBob * 0.7, 99, 102 + bob + armBob * 0.7, 1.2, 2);
      // 垂れた手と指
      ellipse(110, 101 + bob + armBob * 0.85, 5.8, 5.0, (x, y) => paleSkin(x, y, 0.84));
      stroke(108, 105 + bob + armBob * 0.85, 108, 110 + bob + armBob * 0.85, 1.2, 2);
      stroke(113, 104 + bob + armBob * 0.85, 115, 109 + bob + armBob * 0.85, 1.2, 2);
    }, 2.2);

    // 漂う不気味なひとだま粒
    const wy = ((f % 48) / 48);
    const wx = Math.round(28 + Math.sin(wy * Math.PI * 2) * 5);
    const wpy = Math.round(88 - wy * 44);
    const wr = 2.6 + Math.sin(wy * Math.PI) * 2.4;
    if (wr > 2.8) {
      layer(() => {
        ellipse(wx, wpy, wr, wr, 2);
        put(wx - 1, wpy - 1, 2);
      }, 1.5);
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
return mon_zombie_walker_mono;
},
function(){
const mon_mimic_chest_mono = (() => {
  // 牙の宝箱　12fps・48コマ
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

  function woodPlank(x, y, l) {
    const grain = Math.sin((y + Math.sin(x * 0.1) * 1.4) * 0.65) > 0.72;
    const h = ((x + y) % 5 + 5) % 5 === 0 && l < 0.56;
    if (grain || h) return 1;
    return bayer(x, y) < clamp(l, 0.25, 0.9) ? 2 : 1;
  }
  function ironBand(x, y, l) {
    if (l > 0.8) return 2;
    if (l < 0.2) return 1;
    return bayer(x, y) < l ? 2 : 1;
  }
  function tongueTone(x, y, l) {
    if (l > 0.82) return 2;
    const h = ((x + y) % 4 + 4) % 4 === 0 && l < 0.52;
    return (h || bayer(x, y) > l) ? 1 : 2;
  }

  function render(f) {
    const ph = (f / 48) * Math.PI * 2;
    // パクパク開閉する蓋の角度量（大きく開いて→半閉じガブリ！）
    const chomp = 0.5 + 0.5 * Math.cos(ph * 2); // 0=閉め気味, 1=大きく開く
    const lidLift = Math.round(chomp * 16);
    const tongueWave = Math.sin(ph * 4) * 6.0;
    const breath = Math.round(chomp * 2.0);

    // 宝箱の下箱（木板・鉄帯・錠前）
    const boxTop = 85 + breath;
    const boxBot = 129;
    layer(() => {
      // 暗黒の口内（奥行き）
      poly([[29, 54 - lidLift * 0.7], [127, 54 - lidLift * 0.7], [128, boxTop + 2], [28, boxTop + 2]], 1);
      // 闇の奥からギラリと光る2つの目
      const eyeY = 69 - lidLift * 0.25;
      for (const ex of [60, 96]) {
        ellipse(ex, eyeY, 6.2, 4.6, 2);
        ellipse(ex + (Math.sin(ph) > 0 ? 1.5 : -1.5), eyeY + 0.4, 2.2, 3.0, 1);
      }

      // 下顎の木箱本体
      poly([[26, boxTop], [130, boxTop], [126, boxBot], [30, boxBot]], (x, y) => {
        const seam = ((y - boxTop) % 14) === 0;
        if (seam && y > boxTop + 4) return 1;
        return woodPlank(x, y, clamp(0.76 - (x - 26) * 0.004 - (y - boxTop) * 0.005, 0.22, 0.85));
      });
      // 左右の鉄バンドとリベット
      for (const bx of [28, 114]) {
        poly([[bx, boxTop], [bx + 14, boxTop], [bx + 12, boxBot], [bx + 2, boxBot]], (x, y) =>
          ironBand(x, y, clamp(0.68 - (x - bx) * 0.025, 0.16, 0.78)));
        stroke(bx + 2, boxTop + 3, bx + 2, boxBot - 3, 0.65, 2);
        ellipse(bx + 7, boxTop + 9, 2.0, 2.0, 2);
        ellipse(bx + 7, boxBot - 9, 2.0, 2.0, 2);
      }
      // 縁の金属リム
      poly([[24, boxTop - 2], [132, boxTop - 2], [131, boxTop + 6], [25, boxTop + 6]], (x, y) =>
        ironBand(x, y, clamp(0.84 - (x - 24) * 0.005, 0.25, 0.9)));
      // 下底のフレーム
      poly([[28, boxBot - 6], [128, boxBot - 6], [126, boxBot], [30, boxBot]], 1);
      // 鍵穴の金属プレート（下顎中央）
      poly([[68, boxTop - 1], [88, boxTop - 1], [86, boxTop + 17], [70, boxTop + 17]], (x, y) =>
        ironBand(x, y, clamp(0.88 - (y - boxTop) * 0.02, 0.28, 0.95)));
      ellipse(78, boxTop + 7, 3.0, 3.0, 1);
      poly([[76, boxTop + 8], [80, boxTop + 8], [81, boxTop + 13], [75, boxTop + 13]], 1);
    }, 2.6);

    // 上蓋（パクパク開閉する丸い木蓋＋鉄バンド）
    const lidBot = 57 - lidLift * 0.65;
    const lidTop = 18 - lidLift * 0.3;
    layer(() => {
      poly([
        [24, lidBot], [28, lidTop + 12], [44, lidTop],
        [112, lidTop], [128, lidTop + 12], [132, lidBot]
      ], (x, y) => {
        const arcSeam = ((y - lidTop) % 12) === 0;
        if (arcSeam && y > lidTop + 4) return 1;
        return woodPlank(x, y, clamp(0.84 - (x - 24) * 0.004 - (y - lidTop) * 0.006, 0.24, 0.9));
      });
      // 上蓋の明るい湾曲ハイライト
      curve([[35, lidTop + 6], [78, lidTop + 2], [120, lidTop + 6]], 1.4, 2);
      // 左右＆中央の鉄ストラップ＋リベット
      for (const bx of [28, 71, 114]) {
        poly([[bx, lidTop], [bx + 14, lidTop], [bx + 14, lidBot], [bx, lidBot]], (x, y) =>
          ironBand(x, y, clamp(0.76 - (x - bx) * 0.03, 0.18, 0.85)));
        stroke(bx + 2, lidTop + 3, bx + 2, lidBot - 3, 0.65, 2);
        ellipse(bx + 7, lidTop + 10, 2.0, 2.0, 2);
        ellipse(bx + 7, lidBot - 10, 2.0, 2.0, 2);
      }
      // 蓋の鉄リム
      poly([[23, lidBot - 6], [133, lidBot - 6], [132, lidBot + 2], [24, lidBot + 2]], (x, y) =>
        ironBand(x, y, clamp(0.88 - (x - 23) * 0.005, 0.26, 0.94)));
    }, 2.6);

    // 上の鋭い白い牙の列
    layer(() => {
      const fxs = [34, 48, 63, 78, 93, 108, 122];
      for (let i = 0; i < fxs.length; i++) {
        const fx = fxs[i];
        const fh = (i % 2 === 0 ? 18 : 13);
        poly([
          [fx - 6, lidBot],
          [fx + 6, lidBot],
          [fx + (i < 3 ? 1 : -1), lidBot + fh]
        ], (x, y) => bayer(x, y) < (x < fx + 1 ? 1.0 : 0.72) ? 2 : 1);
      }
    }, 1.8);

    // 下の鋭い白い牙の列
    layer(() => {
      const fxs = [40, 55, 101, 116];
      for (let i = 0; i < fxs.length; i++) {
        const fx = fxs[i];
        const fh = (i === 1 || i === 2) ? 14 : 17;
        poly([
          [fx - 6, boxTop + 2],
          [fx + 6, boxTop + 2],
          [fx, boxTop - fh]
        ], (x, y) => bayer(x, y) < (x < fx + 1 ? 1.0 : 0.72) ? 2 : 1);
      }
    }, 1.8);

    // ぺろりと長く飛び出して揺れる舌！
    const tipX = 78 + tongueWave;
    const tipY = 136 + Math.round(chomp * 4);
    layer(() => {
      poly([
        [63, boxTop - 4],
        [93, boxTop - 4],
        [95 + tongueWave * 0.25, 104],
        [89 + tongueWave * 0.75, tipY - 8],
        [tipX, tipY],
        [67 + tongueWave * 0.75, tipY - 8],
        [61 + tongueWave * 0.25, 104]
      ], (x, y) => {
        const u = Math.abs(x - (78 + tongueWave * clamp((y - boxTop) / 50, 0, 1)));
        const l = clamp(0.86 - u * 0.025 - (y - boxTop) * 0.005, 0.28, 0.96);
        return tongueTone(x, y, l);
      });
      // 舌の中央の溝ラインとぬめり艶
      curve([[78, boxTop - 2], [78 + tongueWave * 0.3, 108], [tipX, tipY - 12]], 1.2, 1);
      curve([[68, boxTop + 8], [67 + tongueWave * 0.35, 108], [69 + tongueWave * 0.65, 123]], 1.6, 2);
      curve([[85, boxTop + 14], [86 + tongueWave * 0.35, 106]], 1.1, 2);
    }, 2.4);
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
return mon_mimic_chest_mono;
},
function(){
const mon_flame_golem_mono = (() => {
  // 炎のゴーレム　12fps・48コマ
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

  function lavaRock(x, y, l) {
    const chiseled = ((x * 2 + y) % 7 + 7) % 7 === 0 || ((x - y * 2) % 9 + 9) % 9 === 0;
    if (l > 0.72) return 2;
    if (l < 0.14) return 1;
    return (!chiseled && bayer(x, y) < l - 0.12) ? 2 : 1;
  }

  function render(f) {
    const ph = (f / 48) * Math.PI * 2;
    const heave = Math.round(Math.sin(ph * 2) * 3.0);
    const fistY = Math.round(Math.sin(ph * 2 - 0.4) * 5.0);
    const flare = Math.sin(ph * 4) * 2.0;

    // 噴き上がる肩の炎の舌と火の粉
    layer(() => {
      poly([[34, 48 + heave], [28, 30 + heave - flare], [39, 36 + heave], [43, 21 + heave + flare], [52, 42 + heave]], 2);
      poly([[104, 42 + heave], [113, 20 + heave - flare], [117, 36 + heave], [128, 28 + heave + flare], [122, 48 + heave]], 2);
    }, 1.8);

    // 頑丈な岩の脚
    layer(() => {
      poly([[46, 108 + heave * 0.3], [70, 108 + heave * 0.3], [72, 138], [43, 138]], (x, y) =>
        lavaRock(x, y, clamp(0.45 - (x - 44) * 0.012, 0.08, 0.56)));
      curve([[48, 110 + heave * 0.3], [46, 136]], 0.9, 2);
      // 膝のマグマ亀裂
      curve([[46, 122], [58, 119], [69, 124]], 1.5, 2);

      poly([[86, 108 + heave * 0.3], [110, 108 + heave * 0.3], [113, 138], [84, 138]], (x, y) =>
        lavaRock(x, y, clamp(0.4 - (x - 84) * 0.012, 0.08, 0.5)));
      curve([[88, 110 + heave * 0.3], [86, 136]], 0.9, 2);
      curve([[86, 124], [98, 119], [110, 123]], 1.5, 2);
    }, 2.5);

    // 燃え上がるマグマ核の胴体（黒い岩の隙間から真っ白の炎がほとばしる）
    layer(() => {
      poly([
        [44, 44 + heave], [112, 44 + heave],
        [108, 106 + heave * 0.4], [90, 114 + heave * 0.4],
        [66, 114 + heave * 0.4], [48, 106 + heave * 0.4]
      ], (x, y) => {
        const d = Math.hypot((x - 78) * 1.1, (y - (74 + heave)) * 0.9);
        return bayer(x, y) < clamp(1.05 - d * 0.025, 0.25, 1.0) ? 2 : 1;
      });
      // 左胸の黒溶岩プレート
      poly([[45, 48 + heave], [72, 54 + heave], [67, 82 + heave], [48, 76 + heave]], (x, y) =>
        lavaRock(x, y, clamp(0.5 - (x - 45) * 0.012, 0.08, 0.58)));
      // 右胸の黒溶岩プレート
      poly([[84, 54 + heave], [111, 48 + heave], [108, 76 + heave], [89, 82 + heave]], (x, y) =>
        lavaRock(x, y, clamp(0.44 - (x - 84) * 0.012, 0.08, 0.52)));
      // 腹の溶岩ベルト
      poly([[50, 86 + heave * 0.6], [73, 94 + heave * 0.6], [73, 111 + heave * 0.4], [52, 106 + heave * 0.4]], (x, y) =>
        lavaRock(x, y, 0.28));
      poly([[83, 94 + heave * 0.6], [106, 86 + heave * 0.6], [104, 106 + heave * 0.4], [83, 111 + heave * 0.4]], (x, y) =>
        lavaRock(x, y, 0.24));
      // 燃える胸のダイヤモンド・コア（脈動する光）
      const coreR = 11.5 + Math.sin(ph * 4) * 2.0;
      poly([
        [78, 72 + heave - coreR * 1.1],
        [78 + coreR, 72 + heave],
        [78, 72 + heave + coreR * 1.2],
        [78 - coreR, 72 + heave]
      ], 2);
      poly([
        [78, 72 + heave - coreR * 0.5],
        [78 + coreR * 0.45, 72 + heave],
        [78, 72 + heave + coreR * 0.55],
        [78 - coreR * 0.45, 72 + heave]
      ], (x, y) => bayer(x, y) < 0.8 ? 2 : 1);
      // 岩エッジの鋭い白ハイライト
      curve([[47, 50 + heave], [69, 55 + heave]], 1.0, 2);
      curve([[87, 55 + heave], [109, 50 + heave]], 0.9, 2);
    }, 2.6);

    // 頭部（黒岩の兜型ヘッド＋燃えるスリット目）
    layer(() => {
      poly([
        [56, 46 + heave], [54, 30 + heave], [66, 22 + heave],
        [90, 22 + heave], [102, 30 + heave], [100, 46 + heave],
        [78, 52 + heave]
      ], (x, y) => lavaRock(x, y, clamp(0.42 - (x - 54) * 0.008 - (y - 22 - heave) * 0.006, 0.08, 0.55)));
      // 頭頂の溶岩ひび
      curve([[78, 22 + heave], [74, 30 + heave], [78, 34 + heave]], 1.2, 2);
      // 煌めく二つの炎アイ！
      poly([[61, 35 + heave], [73, 39 + heave], [71, 43 + heave], [61, 40 + heave]], 2);
      poly([[95, 35 + heave], [83, 39 + heave], [85, 43 + heave], [95, 40 + heave]], 2);
      // 岩の顎ハイライト
      curve([[58, 29 + heave], [67, 24 + heave], [87, 24 + heave]], 0.8, 2);
    }, 2.5);

    // 巨大な肩岩＋重厚な拳（左右で力強く上下動！）
    // 左腕＆肩
    layer(() => {
      poly([
        [18, 58 + heave], [28, 42 + heave], [49, 44 + heave],
        [52, 68 + heave], [34, 74 + heave], [19, 70 + heave]
      ], (x, y) => lavaRock(x, y, clamp(0.55 - (x - 18) * 0.012, 0.1, 0.62)));
      curve([[21, 56 + heave], [30, 45 + heave], [46, 46 + heave]], 1.1, 2);
      // 巨大な岩の拳
      poly([
        [16, 82 + fistY], [42, 76 + fistY], [46, 108 + fistY],
        [36, 120 + fistY], [18, 118 + fistY], [14, 98 + fistY]
      ], (x, y) => lavaRock(x, y, clamp(0.48 - (x - 14) * 0.012, 0.08, 0.56)));
      // 拳に走るマグマ亀裂
      curve([[18, 92 + fistY], [29, 89 + fistY], [40, 95 + fistY]], 1.6, 2);
      curve([[24, 104 + fistY], [35, 109 + fistY]], 1.5, 2);
      curve([[19, 84 + fistY], [40, 79 + fistY]], 0.9, 2);
    }, 2.6);

    // 右腕＆肩
    layer(() => {
      poly([
        [107, 44 + heave], [128, 42 + heave], [138, 58 + heave],
        [137, 70 + heave], [122, 74 + heave], [104, 68 + heave]
      ], (x, y) => lavaRock(x, y, clamp(0.46 - (x - 104) * 0.012, 0.08, 0.52)));
      curve([[110, 46 + heave], [126, 45 + heave], [135, 56 + heave]], 1.0, 2);
      poly([
        [114, 76 + fistY], [140, 82 + fistY], [142, 98 + fistY],
        [138, 118 + fistY], [120, 120 + fistY], [110, 108 + fistY]
      ], (x, y) => lavaRock(x, y, clamp(0.42 - (x - 110) * 0.012, 0.08, 0.48)));
      curve([[116, 95 + fistY], [127, 89 + fistY], [138, 92 + fistY]], 1.6, 2);
      curve([[121, 109 + fistY], [132, 104 + fistY]], 1.5, 2);
      curve([[116, 79 + fistY], [137, 84 + fistY]], 0.9, 2);
    }, 2.6);

    // 舞い上がる火の粉（黒縁の白い火花）
    for (let i = 0; i < 4; i++) {
      const t = ((f + i * 12) % 48) / 48;
      const side = i % 2 === 0 ? -1 : 1;
      const ex = Math.round(78 + side * (44 + Math.sin(t * Math.PI * 2 + i) * 10));
      const ey = Math.round(44 + heave - t * 30);
      const er = 3.2 - t * 1.4;
      if (ey > 11 && er > 1.2) {
        layer(() => ellipse(ex, ey, er, er * 1.2, 2), 1.4);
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
return mon_flame_golem_mono;
},
function(){
const mon_forest_sprite_mono = (() => {
  // 森の妖精　12fps・48コマ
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
  function dustStar(cx, cy, r) {
    const ri = Math.round(r);
    if (ri < 2) return;
    for (let d = -ri - 1; d <= ri + 1; d++) {
      inkDot(cx + d, cy - 1, 1); inkDot(cx + d, cy + 1, 1);
      inkDot(cx - 1, cy + d, 1); inkDot(cx + 1, cy + d, 1);
    }
    for (let d = -ri; d <= ri; d++) { inkDot(cx + d, cy, 2); inkDot(cx, cy + d, 2); }
  }

  function leafTone(x, y, l) {
    const h = ((x + y) % 5 + 5) % 5 === 0;
    if (l > 0.85) return 2;
    return (h && l < 0.68) || bayer(x, y) > l ? 1 : 2;
  }
  function wingTone(x, y, l) {
    return bayer(x, y) < clamp(l, 0.72, 1.0) ? 2 : 1;
  }
  function hairTone(x, y, l) {
    const s = ((x * 2 - y) % 7 + 7) % 7 === 0 && l < 0.66;
    if (l > 0.78) return 2;
    return (s || bayer(x, y) > l + 0.14) ? 1 : 2;
  }

  function render(f) {
    const ph = (f / 48) * Math.PI * 2;
    const bob = Math.round(Math.sin(ph) * 5.0);
    const flap = Math.sin(ph * 4); // 軽やかに4回羽ばたき！
    const wy = flap * 10;
    const ws = 0.88 + flap * 0.14;
    const blink = (f >= 28 && f <= 30);

    // 透き通る葉っぱの羽根（繊細な葉脈と網点）
    layer(() => {
      // 上羽根・左
      poly([
        [72, 78 + bob],
        [40, 50 + bob + wy * 0.6],
        [15, 36 + bob + wy],
        [18, 66 + bob + wy * 0.6],
        [44, 86 + bob + wy * 0.2]
      ], (x, y) => wingTone(x, y, clamp(0.96 - (72 - x) * 0.003, 0.78, 1.0)));
      // 葉脈
      stroke(70, 77 + bob, 20, 41 + bob + wy, 0.65, 1);
      stroke(52, 63 + bob + wy * 0.3, 44, 49 + bob + wy * 0.6, 0.45, 1);
      stroke(48, 66 + bob + wy * 0.3, 30, 68 + bob + wy * 0.5, 0.45, 1);

      // 下羽根・左
      poly([
        [72, 86 + bob],
        [34, 88 + bob + wy * 0.4],
        [24, 108 + bob + wy * 0.7],
        [46, 114 + bob + wy * 0.4],
        [68, 96 + bob]
      ], (x, y) => wingTone(x, y, 0.86));
      stroke(68, 88 + bob, 28, 106 + bob + wy * 0.6, 0.6, 1);

      // 上羽根・右
      poly([
        [84, 78 + bob],
        [116, 50 + bob + wy * 0.6],
        [141, 36 + bob + wy],
        [138, 66 + bob + wy * 0.6],
        [112, 86 + bob + wy * 0.2]
      ], (x, y) => wingTone(x, y, clamp(0.95 - (x - 84) * 0.003 * ws, 0.76, 1.0)));
      stroke(86, 77 + bob, 136, 41 + bob + wy, 0.65, 1);
      stroke(104, 63 + bob + wy * 0.3, 112, 49 + bob + wy * 0.6, 0.45, 1);
      stroke(108, 66 + bob + wy * 0.3, 126, 68 + bob + wy * 0.5, 0.45, 1);

      // 下羽根・右
      poly([
        [84, 86 + bob],
        [122, 88 + bob + wy * 0.4],
        [132, 108 + bob + wy * 0.7],
        [110, 114 + bob + wy * 0.4],
        [88, 96 + bob]
      ], (x, y) => wingTone(x, y, 0.84));
      stroke(88, 88 + bob, 128, 106 + bob + wy * 0.6, 0.6, 1);
    }, 1.9);

    // 宙にふわりと垂れる華奢な脚
    layer(() => {
      curve([[71, 110 + bob], [66, 126 + bob], [62, 133 + bob]], 3.6, 2);
      curve([[85, 110 + bob], [89, 123 + bob], [92, 130 + bob]], 3.6, 2);
    }, 2.0);

    // 緑の葉っぱのドレス（重なり合う花びら風スカート）
    layer(() => {
      poly([
        [63, 74 + bob], [93, 74 + bob],
        [108, 112 + bob], [94, 116 + bob], [86, 108 + bob],
        [78, 120 + bob], [70, 108 + bob], [62, 116 + bob], [48, 112 + bob]
      ], (x, y) => leafTone(x, y, clamp(0.84 - (x - 50) * 0.006 - (y - 74 - bob) * 0.005, 0.28, 0.92)));
      // 葉脈ハイライト
      stroke(78, 80 + bob, 78, 116 + bob, 0.75, 2);
      stroke(70, 88 + bob, 56, 110 + bob, 0.65, 2);
      stroke(86, 88 + bob, 100, 110 + bob, 0.65, 2);
      // 腰のつるベルト
      curve([[62, 87 + bob], [78, 90 + bob], [94, 87 + bob]], 1.2, 2);
    }, 2.2);

    // 右手（小枝の星の杖を掲げる）
    layer(() => {
      curve([[91, 77 + bob], [107, 72 + bob], [116, 62 + bob]], 3.6, 2);
      // 小枝の杖
      stroke(114, 70 + bob, 128, 36 + bob, 1.5, 1);
      // 杖先の輝く星
      ellipse(129, 34 + bob, 5.2, 5.2, 2);
    }, 1.8);
    dustStar(129, 34 + bob, Math.round(7 + Math.sin(ph * 4) * 2.5));

    // 左手
    layer(() => {
      curve([[65, 77 + bob], [50, 84 + bob], [44, 78 + bob]], 3.6, 2);
    }, 2.0);

    // 頭部（ふんわり丸みのある波髪・葉っぱの冠・小さな白い花）
    layer(() => {
      ellipse(78, 57 + bob, 23.0, 19.5, (x, y) => hairTone(x, y, clamp(0.86 - (y - 40 - bob) * 0.011, 0.32, 0.96)));
      ellipse(57, 68 + bob, 8.5, 11.5, (x, y) => hairTone(x, y, clamp(0.82 - (y - 58 - bob) * 0.014, 0.28, 0.92)));
      ellipse(99, 68 + bob, 8.5, 11.5, (x, y) => hairTone(x, y, clamp(0.76 - (y - 58 - bob) * 0.014, 0.24, 0.88)));
      // 顔
      ellipse(78, 59 + bob, 17.5, 15.0, 2);
      // 前髪
      poly([
        [58, 46 + bob], [98, 46 + bob], [96, 54 + bob],
        [89, 50 + bob], [82, 56 + bob], [76, 49 + bob],
        [68, 56 + bob], [62, 50 + bob], [57, 56 + bob]
      ], (x, y) => hairTone(x, y, 0.86));
      // 葉の冠（尖った若葉シルエット）
      poly([
        [55, 45 + bob], [63, 33 + bob], [72, 37 + bob],
        [78, 22 + bob], [84, 37 + bob], [93, 33 + bob], [101, 45 + bob]
      ], (x, y) => leafTone(x, y, clamp(0.82 - (x - 55) * 0.008, 0.32, 0.9)));
      // 髪飾りの小花
      ellipse(64, 40 + bob, 5.2, 5.0, 2);
      ellipse(64, 40 + bob, 2.0, 2.0, 1);
      // 愛らしい瞳と笑顔
      if (blink) {
        curve([[66, 60 + bob], [70, 58 + bob], [74, 60 + bob]], 0.9, 1);
        curve([[82, 60 + bob], [86, 58 + bob], [90, 60 + bob]], 0.9, 1);
      } else {
        for (const ex of [70, 86]) {
          ellipse(ex, 61 + bob, 3.8, 4.4, 1);
          ellipse(ex - 0.8, 59.5 + bob, 1.6, 1.8, 2);
          put(ex + 1.2, 63 + bob, 2);
        }
      }
      curve([[74, 68 + bob], [78, 71 + bob], [82, 68 + bob]], 0.85, 1);
    }, 2.2);

    // 振りまく光の粉（きらきら落下して循環）
    for (let i = 0; i < 4; i++) {
      const t = ((f + i * 12) % 48) / 48;
      const dx = Math.round(48 + i * 22 + Math.sin(t * Math.PI * 2) * 8);
      const dy = Math.round(80 + bob + t * 50);
      if (dy < 140) dustStar(dx, dy, Math.round(2 + Math.sin(t * Math.PI) * 3));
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
return mon_forest_sprite_mono;
},
function(){
const mon_baby_dragon_green_mono = (() => {
  // 緑の子竜　12fps・48コマ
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

  function scaleTone(x, y, l) {
    // 子竜のうろこ模様（上品な弧型ドットパターン）
    const sy = Math.floor(y / 6);
    const sx = (x + (sy & 1) * 4) % 8;
    const ry = y % 6;
    const edge = (ry === 5 && sx >= 1 && sx <= 6) || (ry === 4 && (sx === 0 || sx === 7));
    if (edge && l < 0.78) return 1;
    return bayer(x, y) < clamp(l, 0.25, 0.92) ? 2 : 1;
  }

  function render(f) {
    const ph = (f / 48) * Math.PI * 2;
    const bob = Math.round(Math.sin(ph * 2) * 3.5);
    const flap = Math.sin(ph * 4) * 11;
    const tailSway = Math.sin(ph * 2 - 0.8) * 5.0;
    const blink = (f >= 30 && f <= 32);

    // くるりと左に跳ねる尻尾（背ビレ付き）
    layer(() => {
      curve([
        [62, 114 + bob], [40, 120 + bob],
        [24, 108 + bob + tailSway * 0.6],
        [18, 92 + bob + tailSway]
      ], 7.5, (x, y) => scaleTone(x, y, clamp(0.84 - (y - 90 - bob) * 0.01, 0.34, 0.92)));
      // 尻尾の小さな葉っぱ型スパイク先端
      poly([
        [18, 92 + bob + tailSway], [12, 82 + bob + tailSway],
        [25, 84 + bob + tailSway], [22, 95 + bob + tailSway]
      ], 2);
      // 背中のギザギザ突起
      poly([[34, 106 + bob], [38, 96 + bob], [44, 108 + bob]], 2);
    }, 2.4);

    // 小さな翼（パタパタ元気に羽ばたく！）
    layer(() => {
      const tipX = 24;
      const tipY = 44 + bob + flap;
      poly([
        [64, 80 + bob],
        [38, 48 + bob + flap * 0.7],
        [tipX, tipY],
        [26, 68 + bob + flap * 0.5],
        [38, 72 + bob + flap * 0.4],
        [44, 84 + bob + flap * 0.2],
        [60, 90 + bob]
      ], (x, y) => {
        const rib = ((x + y) % 6 === 0);
        return rib ? 1 : (bayer(x, y) < 0.74 ? 2 : 1);
      });
      // 翼の骨格フレーム（白く浮かび上がる）
      curve([[62, 79 + bob], [39, 50 + bob + flap * 0.7], [tipX + 2, tipY + 2]], 1.9, 2);
      stroke(43, 56 + bob + flap * 0.65, 29, 67 + bob + flap * 0.5, 1.1, 2);
      stroke(48, 63 + bob + flap * 0.55, 42, 78 + bob + flap * 0.3, 1.1, 2);
    }, 2.4);

    // 後ろ足と前足（爪付き）
    layer(() => {
      ellipse(62, 128 + bob * 0.4, 12.0, 9.0, (x, y) => scaleTone(x, y, 0.66));
      ellipse(85, 130 + bob * 0.4, 13.0, 8.5, (x, y) => scaleTone(x, y, 0.72));
      // 白い爪
      poly([[92, 134 + bob * 0.4], [100, 133 + bob * 0.4], [95, 138 + bob * 0.4]], 2);
      poly([[84, 136 + bob * 0.4], [91, 136 + bob * 0.4], [87, 140 + bob * 0.4]], 2);
    }, 2.3);

    // ぷっくり丸い胴体＋黄色い腹（横縞うろこ！）
    layer(() => {
      ellipse(74, 102 + bob, 26, 25, (x, y) =>
        scaleTone(x, y, clamp(0.84 - (x - 50) * 0.009 - (y - 78 - bob) * 0.007, 0.28, 0.92)));
      // 明るい腹の蛇腹プレート
      ellipse(86, 107 + bob, 14.5, 18.0, (x, y) => {
        const line = ((y - bob) % 7 === 0);
        return line ? 1 : (bayer(x, y) < 0.96 ? 2 : 1);
      });
      // 手前に添える小さな前足
      ellipse(93, 98 + bob, 7.5, 6.2, (x, y) => scaleTone(x, y, 0.8));
      stroke(98, 99 + bob, 101, 101 + bob, 0.9, 2);
    }, 2.5);

    // 可愛いドラゴン頭部（ツノ・鼻・きらきら目・笑顔）
    layer(() => {
      // 小さな角（2本・しま模様）
      poly([[56, 36 + bob], [48, 17 + bob], [64, 29 + bob]], (x, y) => ((y - bob) % 5 === 0) ? 1 : 2);
      poly([[78, 34 + bob], [76, 16 + bob], [88, 30 + bob]], (x, y) => ((y - bob) % 5 === 0) ? 1 : 2);
      // 丸い頭と突き出た可愛い鼻先（マズル）
      ellipse(74, 52 + bob, 24.5, 22.0, (x, y) =>
        scaleTone(x, y, clamp(0.88 - (x - 50) * 0.008 - (y - 30 - bob) * 0.006, 0.34, 0.95)));
      ellipse(98, 57 + bob, 15.0, 12.5, (x, y) =>
        scaleTone(x, y, clamp(0.9 - (y - 46 - bob) * 0.015, 0.4, 0.96)));
      // 鼻の穴
      ellipse(105, 52 + bob, 2.2, 2.0, 1);
      // 元気な目
      if (blink) {
        curve([[78, 51 + bob], [84, 48 + bob], [89, 51 + bob]], 1.3, 1);
      } else {
        ellipse(83, 50 + bob, 5.5, 6.6, 1);
        ellipse(81.5, 47.6 + bob, 2.3, 2.6, 2);
        put(84.8, 52.8 + bob, 2);
      }
      // 頬と小さなにっこり口
      curve([[93, 62 + bob], [102, 63 + bob], [110, 60 + bob]], 1.0, 1);
      // 可愛いきば1本
      poly([[104, 62 + bob], [106, 66 + bob], [108, 62 + bob]], 2);
      // 眉の丸うろこライン
      curve([[76, 41 + bob], [84, 39 + bob], [90, 42 + bob]], 0.9, 1);
    }, 2.5);

    // 口からぽふっと吐き出す小さな風の輪（2つが膨らみながら右へ！）
    for (let i = 0; i < 2; i++) {
      const t = ((f + i * 24) % 48) / 48;
      if (t < 0.08 || t > 0.9) continue;
      const cx = Math.round(115 + t * 22);
      const cy = Math.round(58 + bob - t * 14);
      const rx = 3.2 + t * 4.2;
      const ry = 5.0 + t * 5.8;
      const steps = 20;
      for (let s = 0; s < steps; s++) {
        const a = (s / steps) * Math.PI * 2;
        const px = Math.round(cx + Math.cos(a) * rx);
        const py = Math.round(cy + Math.sin(a) * ry);
        inkDot(px, py - 1, 1); inkDot(px, py + 1, 1);
        inkDot(px - 1, py, 1); inkDot(px + 1, py, 1);
      }
      for (let s = 0; s < steps; s++) {
        const a = (s / steps) * Math.PI * 2;
        inkDot(Math.round(cx + Math.cos(a) * rx), Math.round(cy + Math.sin(a) * ry), 2);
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
return mon_baby_dragon_green_mono;
},
function(){
const mon_eye_bat_mono = (() => {
  // 一つ目コウモリ　12fps・48コマ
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

  function wingTone(x, y, l) {
    const h = ((x + y) % 5 + 5) % 5 === 0;
    const h2 = ((x - y) % 5 + 5) % 5 === 0;
    if (l > 0.85) return 2;
    if (l < 0.16) return 1;
    return (h || (l < 0.4 && h2) || bayer(x, y) > l) ? 1 : 2;
  }
  function furTone(x, y, l) {
    const tuft = ((x * 2 + Math.floor(y / 2)) % 6 + 6) % 6 === 0;
    return (tuft || bayer(x, y) > l) ? 1 : 2;
  }

  function render(f) {
    const ph = (f / 48) * Math.PI * 2;
    const flap = Math.sin(ph * 4); // 元気にぱたぱた！
    const wy = flap * 16;
    const bob = Math.round(-flap * 5.0);
    // 瞳がきょろりと動く（左→中央→右→まばたき→中央）
    let pupilX = 0, pupilY = 0;
    let blink = false;
    if (f < 14) pupilX = Math.sin((f / 14) * Math.PI) * -7.5;
    else if (f >= 18 && f < 32) pupilX = Math.sin(((f - 18) / 14) * Math.PI) * 7.5;
    else if (f >= 36 && f < 44) pupilY = Math.sin(((f - 36) / 8) * Math.PI) * -4.0;
    else if (f >= 44 && f <= 46) blink = true;

    // 左右のコウモリ翼（骨指・ツメ・ギザギザ皮膜！）
    for (const dir of [-1, 1]) {
      layer(() => {
        const ax = 78 + dir * 24;
        const ay = 74 + bob;
        const mx = 78 + dir * 46;
        const my = 50 + bob + wy * 0.7;
        const tx = 78 + dir * 61;
        const ty = 59 + bob + wy;
        const b1x = 78 + dir * 53;
        const b1y = 92 + bob + wy * 0.5;
        const b2x = 78 + dir * 39;
        const b2y = 98 + bob + wy * 0.35;
        const b3x = 78 + dir * 28;
        const b3y = 104 + bob + wy * 0.2;
        poly([
          [ax, ay], [mx, my], [tx, ty],
          [b1x, b1y], [b2x + dir * 3, b2y - 6],
          [b2x, b2y], [b3x + dir * 4, b3y - 6], [b3x, b3y]
        ], (x, y) => {
          const l = clamp(0.58 - (Math.abs(x - 78) - 24) * 0.008 - (y - 45 - bob) * 0.006, 0.14, 0.76);
          return wingTone(x, y, l);
        });
        // 翼の骨フレーム（白いハイライト弧）
        curve([[ax, ay], [mx, my], [tx, ty]], 1.8, 2);
        stroke(mx, my, b1x, b1y, 1.0, 2);
        stroke(mx, my, b2x, b2y, 1.0, 2);
        // 翼の上ツメ
        poly([[mx - dir * 3, my - 2], [mx + dir * 2, my - 10], [mx + dir * 5, my - 1]], 2);
      }, 2.4);
    }

    // 小さなちょこんとした足
    layer(() => {
      poly([[68, 108 + bob], [73, 108 + bob], [71, 120 + bob], [66, 118 + bob]], 1);
      poly([[83, 108 + bob], [88, 108 + bob], [90, 118 + bob], [85, 120 + bob]], 1);
    }, 1.8);

    // 尖った耳（左右）
    layer(() => {
      poly([[56, 52 + bob], [50, 25 + bob], [69, 43 + bob]], (x, y) => furTone(x, y, 0.44));
      poly([[58, 46 + bob], [54, 32 + bob], [64, 42 + bob]], 2);
      poly([[100, 52 + bob], [106, 25 + bob], [87, 43 + bob]], (x, y) => furTone(x, y, 0.4));
      poly([[98, 46 + bob], [102, 32 + bob], [92, 42 + bob]], 2);
    }, 2.3);

    // まんまるもふもふボディ＋可愛い小さなキバ
    layer(() => {
      ellipse(78, 76 + bob, 31.0, 32.0, (x, y) => {
        const u = (x - 78) / 31, v = (y - (76 + bob)) / 32;
        return furTone(x, y, clamp(0.62 - u * 0.14 - v * 0.16, 0.14, 0.78));
      });
      // 下あごのちょこんとした2本のキバ！
      poly([[69, 104 + bob], [73, 112 + bob], [76, 104 + bob]], 2);
      poly([[80, 104 + bob], [83, 112 + bob], [87, 104 + bob]], 2);
      // もふもふ頭頂の毛束
      poly([[71, 45 + bob], [75, 36 + bob], [79, 43 + bob], [84, 37 + bob], [86, 46 + bob]], 1);

      // 主役の大きな一つ目！（白目・放射状の虹彩・きょろり瞳・キラキラハイライト）
      const ex = 78, ey = 73 + bob;
      if (blink) {
        ellipse(ex, ey, 22.0, 21.0, (x, y) => furTone(x, y, 0.46));
        curve([[58, ey + 2], [78, ey + 8], [98, ey + 2]], 2.2, 1);
      } else {
        ellipse(ex, ey, 22.0, 21.0, (x, y) => {
          const v = (y - ey) / 21;
          return v < -0.58 ? (bayer(x, y) < 0.76 ? 2 : 1) : 2;
        });
        // 虹彩（黄色を表現する上品な放射網点リング！）
        const ix = ex + pupilX;
        const iy = ey + pupilY;
        ellipse(ix, iy, 12.2, 12.8, 1);
        ellipse(ix, iy, 10.6, 11.2, (x, y) => {
          const dx = x - ix, dy = y - iy;
          const ang = Math.atan2(dy, dx);
          const spoke = Math.abs(Math.sin(ang * 10)) < 0.16;
          return spoke ? 1 : (bayer(x, y) < 0.84 ? 2 : 1);
        });
        // 大きな黒瞳孔
        ellipse(ix, iy, 6.2, 6.8, 1);
        // ぱちっと輝く白のキャッチライト
        ellipse(ix - 4.0, iy - 4.2, 3.2, 3.0, 2);
        put(ix + 3.2, iy + 4.0, 2);
        // 上まぶたの立体陰影弧
        curve([[59, ey - 11], [78, ey - 20], [97, ey - 11]], 1.4, 1);
      }
    }, 2.6);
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
return mon_eye_bat_mono;
}
]);
