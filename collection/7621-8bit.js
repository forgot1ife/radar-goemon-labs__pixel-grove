window.pixelBatch("7621-8bit",[
function(){
const gravy_boat_porcelain_8bit = (() => {
  // 白磁のソースポット　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 20 && y <= 20) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= 21 && y <= 21) post.push([x, y, c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry - 0.3); y <= cy + ry + 0.3; y++) {
      for (let x = Math.ceil(cx - rx - 0.3); x <= cx + rx + 0.3; x++) {
        if (((x - cx) / (rx + 0.3)) ** 2 + ((y - cy) / (ry + 0.3)) ** 2 <= 1) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  // 重なる部品は暗色の境界線で分ける
  function part(draw) {
    const base = g, top = new Array(S * S).fill("");
    g = top;
    draw();
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) base[i] = top[i];
      else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = K;
    }
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function flush() {
    const out = g.slice();
    for (let i = S; i < S * (S - 1); i++) {
      if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(t) {
  // 楕円の受け皿
  oval(11, 17.5, 9, 2.4, "#c8d0ec");
  oval(11, 17, 8.6, 1.6, "#ffffff");
  line(4, 19, 18, 19, "#e8ac2c");
  // 舟形のポット
  part(() => {
    art(2, 9, [
      "WW.................",
      "WWWW...........GG..",
      ".WWWWWGGGGGGWWWWGG.",
      "..WWWWWWWWWWWWWW.WW",
      "..wWWWWWWWWWWWWw.WW",
      "...wWWWWWWWWWWwWWW.",
      "....wwWWWWWWwwsW...",
      "......wwwwwws......",
      "......GGGGGGG......"
    ], { W: "#ffffff", w: "#d4daf4", s: "#aab4dc", G: "#f0b428" });
  });
  // 艶やかな茶色のソース
  part(() => {
    rect(7, 9, 8, 1, "#8a4414");
    rect(6, 10, 10, 1, "#a85a1c");
    rect(8, 8, 5, 1, "#b86824");
    const s = (t / 6 | 0) % 4;
    px(8 + s, 9, "#ffc870"); px(9 + s, 9, "#e89840");
  });
  px(2, 9, "#f0b428"); px(3, 10, "#f0b428"); px(4, 11, "#f0b428"); px(5, 11, "#f0b428");
  // 青い絵付け
  for (const [x, y] of [[9, 13], [10, 14], [11, 13], [10, 12]]) px(x, y, "#3a68d0");
  px(10, 13, "#ffcc20");
  // 立ち昇る湯気
  for (const [x, ph] of [[8, 0], [12, 3], [15, 5]]) {
    for (let k = 0; k < 6; k++) {
      if ((k - (t / 3 | 0) + ph + 48) % 8 >= 5) continue;
      dot(x + Math.round(wave(t, 24, k * 1.1 + ph)), 7 - k, k % 2 ? "#8c9cc8" : "#aebce0");
    }
  }
}

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return gravy_boat_porcelain_8bit;
},
function(){
const fx_rainbow_meteor_drop_8bit = (() => {
  // 七色の流星撃　12fps・20コマ
  const S = 24, N = 20, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 20 && y <= 20) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= 21 && y <= 21) post.push([x, y, c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  // 重なる部品は暗色の境界線で分ける
  function part(draw) {
    const base = g, top = new Array(S * S).fill("");
    g = top;
    draw();
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) base[i] = top[i];
      else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = K;
    }
  }
  function flush() {
    const out = g.slice();
    for (let i = S; i < S * (S - 1); i++) {
      if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(t) {
  const stars = [[3, 7, "#ee2c48", "#ff98a0"], [5, 3, "#ffc414", "#fff080"], [11, 2, "#24b848", "#90f890"], [17, 3, "#2c78f0", "#8cccff"], [19, 7, "#a040e8", "#d8a0ff"]];
  // 着弾点で弾ける星形リング
  const k = (t + 2) % 4;
  const r = 2.5 + k * 1.4;
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4;
    const rr = i % 2 ? r * 0.72 : r;
    dot(11 + Math.cos(a) * rr * 1.4, 16 + Math.sin(a) * rr * 0.75, k < 2 ? "#ff9a18" : "#ffc838");
  }
  stars.forEach(([sx, sy, c, hi], i) => {
    const a = ((t + i * 4) % 20) / 20;
    const e = a * a * 0.5 + a * 0.5;
    const x = sx + (11 - sx) * e, y = sy + (15 - sy) * e;
    const dx = 11 - sx, dy = 15 - sy, len = Math.hypot(dx, dy);
    for (let j = 6; j >= 1; j--) {
      const tx = x - dx / len * j, ty = y - dy / len * j;
      if (ty < sy - 2) continue;
      px(tx, ty, j > 3 ? hi : c);
      if (j < 4) px(tx + (dx < 0 ? -1 : 1), ty, hi);
    }
    part(() => {
      const X = Math.round(x), Y = Math.round(y);
      rect(X - 1, Y, 3, 1, c); rect(X, Y - 1, 1, 3, c);
      px(X, Y, "#ffffff");
    });
  });
  part(() => {
    rect(9, 16, 5, 1, "#ffffff"); rect(11, 14, 1, 5, "#ffffff"); rect(10, 15, 3, 3, "#ffffff");
    if (k < 2) { px(9, 16, "#fff080"); px(13, 16, "#fff080"); px(11, 18, "#fff080"); px(11, 14, "#fff080"); }
  });
  dot(3, 16 + (t / 5 | 0) % 2, "#ffc414"); dot(19, 17 - (t / 5 | 0) % 2, "#ffc414");
}

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return fx_rainbow_meteor_drop_8bit;
},
function(){
const ui_web_focus_blur_lens_8bit = (() => {
  // ピント合わせ枠　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 20 && y <= 20) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= 21 && y <= 21) post.push([x, y, c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry - 0.3); y <= cy + ry + 0.3; y++) {
      for (let x = Math.ceil(cx - rx - 0.3); x <= cx + rx + 0.3; x++) {
        if (((x - cx) / (rx + 0.3)) ** 2 + ((y - cy) / (ry + 0.3)) ** 2 <= 1) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function spark(x, y, r, c) {
    for (let i = -r; i <= r; i++) { dot(x + i, y, c); dot(x, y + i, c); }
  }
  function flush() {
    const out = g.slice();
    for (let i = S; i < S * (S - 1); i++) {
      if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(t) {
  const f = (t + 30) % 48;
  const c = Math.round(pulse(f, 6, 14, 36, 46) * 2);
  const lock = f >= 16 && f < 38;
  // 四隅の青い角括弧
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
    const x = 11 + sx * (9 - c), y = 11 + sy * (9 - c);
    for (let i = 0; i < 5 - (c > 1 ? 1 : 0); i++) {
      px(x - sx * i, y, "#2c78f0"); px(x - sx * i, y - sy, i ? "#70b8ff" : "#2c78f0");
      px(x, y - sy * i, "#2c78f0"); px(x - sx, y - sy * i, i ? "#70b8ff" : "#2c78f0");
    }
  }
  // 中央の光学ピント輪
  oval(11, 11, 4.4, 4.4, (x, y) => (x - 11) + (y - 11) < 0 ? "#e8ecf8" : "#8a93b8");
  oval(11, 11, 3, 3, lock ? "#c4f0ff" : "#8cb8e0");
  px(9, 9, "#ffffff"); px(10, 9, "#ffffff"); px(9, 10, "#ffffff");
  const dotc = lock ? "#18c848" : "#56607c";
  rect(10, 11, 3, 1, dotc); rect(11, 10, 1, 3, dotc);
  if (lock) px(11, 11, "#b8ffb0");
  if (f >= 16 && f < 28) {
    const r = f < 19 || f >= 25 ? 1 : 2;
    spark(13, 9, r, "#3cf068"); dot(13, 9, "#ffffff");
  }
}

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return ui_web_focus_blur_lens_8bit;
},
function(){
const magnetic_sand_hourglass_toy_8bit = (() => {
  // 磁気の砂鉄時計　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 20 && y <= 20) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= 21 && y <= 21) post.push([x, y, c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry - 0.3); y <= cy + ry + 0.3; y++) {
      for (let x = Math.ceil(cx - rx - 0.3); x <= cx + rx + 0.3; x++) {
        if (((x - cx) / (rx + 0.3)) ** 2 + ((y - cy) / (ry + 0.3)) ** 2 <= 1) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  // 重なる部品は暗色の境界線で分ける
  function part(draw) {
    const base = g, top = new Array(S * S).fill("");
    g = top;
    draw();
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) base[i] = top[i];
      else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = K;
    }
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function spark(x, y, r, c) {
    for (let i = -r; i <= r; i++) { dot(x + i, y, c); dot(x, y + i, c); }
  }
  function flush() {
    const out = g.slice();
    for (let i = S; i < S * (S - 1); i++) {
      if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(t) {
  // ひょうたん型ガラス
  oval(11, 6, 4.6, 3.8, "#9cd0fc");
  oval(11, 13, 6.6, 4.4, "#9cd0fc");
  rect(9, 8, 5, 3, "#9cd0fc");
  oval(11, 6, 3.4, 2.6, "#e8f6ff");
  oval(11, 13, 5.4, 3.4, "#e8f6ff");
  rect(10, 9, 3, 2, "#e8f6ff");
  // 上の砂鉄
  rect(9, 6, 5, 2, "#2c2440"); rect(10, 8, 3, 1, "#2c2440"); px(11, 9, "#2c2440");
  px(9 + (t / 4 | 0) % 5, 6, "#8c84a8");
  // 落ちる粒
  if ((t / 2 | 0) % 3 !== 0) px(11, 10, "#2c2440");
  px(11, 10 + (t / 2 | 0) % 2, "#2c2440");
  // 下でツンツン伸びる針山
  rect(6, 16, 11, 1, "#2c2440");
  [[7, 3, 0], [9, 5, 2], [11, 4, 4], [13, 5, 1], [15, 3, 3]].forEach(([x, h, ph]) => {
    const hh = h + Math.round(wave(t, 16, ph));
    for (let j = 1; j <= hh; j++) px(x, 16 - j, j === hh ? "#6c5cb0" : "#2c2440");
    px(x - 1, 15, "#2c2440"); if (hh > 2) px(x + (x < 11 ? 1 : -1), 15, "#2c2440");
  });
  px(8, 4, "#ffffff"); px(8, 5, "#ffffff"); px(5, 12, "#ffffff"); px(5, 13, "#ffffff");
  // 木の上蓋と磁石入り台座
  part(() => { rect(8, 2, 7, 1, "#e0a250"); px(14, 2, "#9a5424"); });
  part(() => {
    rect(5, 17, 13, 1, "#f0bc68");
    rect(4, 18, 15, 3, "#b06428");
    line(4, 20, 18, 20, "#7a3c18");
    rect(8, 18, 3, 2, "#e22c3c"); rect(11, 18, 3, 2, "#c4cce0");
  });
  const k = (t + 8) % 24;
  if (k < 8) spark(18, 7, k > 1 && k < 6 ? 1 : 0, "#ffb820");
}

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return magnetic_sand_hourglass_toy_8bit;
},
function(){
const snowshoe_racing_pair_8bit = (() => {
  // 競技用スノーシュー　12fps・24コマ
  const S = 24, N = 24, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 20 && y <= 20) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= 21 && y <= 21) post.push([x, y, c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  // 重なる部品は暗色の境界線で分ける
  function part(draw) {
    const base = g, top = new Array(S * S).fill("");
    g = top;
    draw();
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) base[i] = top[i];
      else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = K;
    }
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function flush() {
    const out = g.slice();
    for (let i = S; i < S * (S - 1); i++) {
      if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(t) {
  const step = wave(t, 24);
  const shoe = (cx, dy, mir) => part(() => {
    const top = 3 + dy;
    const half = [1, 2, 3, 3, 3, 3, 3, 3, 3, 2, 2, 2, 1, 1, 0];
    half.forEach((h, j) => {
      for (let x = -h; x <= h; x++) {
        const rim = Math.abs(x) >= h - (h > 1 ? 0 : 1) || j === 0;
        px(cx + x, top + j, rim ? (x * mir < 0 ? "#ffb040" : "#f4701c") : "#3c3450");
      }
    });
    // 締め具と編み目
    px(cx - 1, top + 3, "#8a86a8"); px(cx + 1, top + 3, "#8a86a8");
    px(cx, top + 9, "#8a86a8"); px(cx - 1, top + 10, "#8a86a8"); px(cx + 1, top + 10, "#8a86a8");
    rect(cx - 2, top + 5, 5, 1, "#e22c3c"); rect(cx - 2, top + 7, 5, 1, "#e22c3c");
    rect(cx - 1, top + 6, 3, 1, "#ffe040");
    // 滑り止め爪
    px(cx - 1, top + 2, "#e8ecf8"); px(cx + 1, top + 2, "#e8ecf8"); px(cx, top + 8, "#e8ecf8");
  });
  const dl = Math.round(step * 2);
  shoe(6, Math.max(0, 1 + dl) - 1, 1);
  shoe(16, Math.max(0, 1 - dl) - 1, -1);
  // 散る雪粒
  const puff = (cx, k) => {
    if (k < 0 || k > 8) return;
    const d = k >> 1;
    for (const s of [-1, 1]) {
      dot(cx + s * (3 + d * 0.6), 19 - d, "#58a8e8");
      dot(cx + s * (2 + d), 20 - (d >> 1), "#9cd0f8");
    }
  };
  puff(6, (t - 4 + 24) % 24);
  puff(16, (t - 16 + 24) % 24);
  dot(11, 3 + (t >> 1) % 12, "#58a8e8");
  dot(2, 2 + (t >> 2), "#9cd0f8"); dot(20, 8 - (t >> 2) + 4, "#9cd0f8");
}

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return snowshoe_racing_pair_8bit;
},
function(){
const striped_boatneck_shirt_8bit = (() => {
  // 紺縞のバスクシャツ　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  // 部品ごとに濃い輪郭を付けて重ねる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = S; i < S * S - S; i++) {
      if (!top[i] && g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = K;
    }
    top.forEach((c, i) => { if (c) g[i] = c; });
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const sway = Math.round(wave(f, 48)), flap = Math.round(wave(f, 24, -1.2));
    const tone = (y, lit) => (y >= 8 && y % 3 === 0 ? (lit ? "#2c48ac" : "#19265e") : (lit ? "#ffffff" : "#c3cfee"));
    // 斜めに開いた長袖
    for (const s of [-1, 1]) {
      part(() => {
        const end = 16 + s * flap;
        for (let y = 6; y <= end; y++) {
          const spread = Math.min(3, Math.floor((y - 6) / 3));
          const x = s < 0 ? 5 - spread : 15 + spread;
          for (let i = 0; i < 3; i++) px(x + i, y, tone(y, s < 0));
        }
      });
    }
    part(() => {
      for (let y = 5; y <= 19; y++) {
        const dx = y >= 15 ? sway : 0;
        for (let x = 7; x <= 15; x++) {
          if (y === 5 && x >= 9 && x <= 13) continue;
          px(x + dx, y, tone(y, x < 14));
        }
      }
      for (let x = 9; x <= 13; x++) px(x, 6, "#6c7cac");
      px(9, 7, "#c3cfee"); px(13, 7, "#c3cfee");
    });
    // 海風
    const t = f % 24;
    const x = t < 12 ? 2 + (t >> 2) : 16 + ((t - 12) >> 2);
    dot(x, 2, "#48b8f0"); dot(x + 1, 2, "#48b8f0"); dot(x + 2, 3, "#48b8f0");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return striped_boatneck_shirt_8bit;
},
function(){
const guarana_berry_soda_8bit = (() => {
  // ガラナソーダ杯　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function disc(cx, cy, rx, ry, c) {
    for (let y = -ry; y <= ry; y++) {
      const w = Math.floor((rx + 0.4) * Math.sqrt(Math.max(0, 1 - (y / (ry + 0.4)) ** 2)));
      for (let x = -w; x <= w; x++) px(cx + x, cy + y, c);
    }
  }
  // 部品ごとに濃い輪郭を付けて重ねる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = S; i < S * S - S; i++) {
      if (!top[i] && g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = K;
    }
    top.forEach((c, i) => { if (c) g[i] = c; });
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    part(() => {
      for (let y = 6; y <= 20; y++) {
        const inset = y > 14 ? 1 : 0;
        const l = 4 + inset, r = 15 - inset;
        for (let x = l; x <= r; x++) {
          let c = x <= l + 1 ? "#ffd44a" : x >= r - 1 ? "#c4680c" : "#f29c14";
          if (y === 6) c = "#dff6ff";
          if (y === 7) c = "#a8d8f4";
          if (y === 8) c = (x + (f >> 2)) % 3 ? "#fff0b0" : "#ffffff";
          if (y >= 19) c = x < 9 ? "#cfeeff" : "#86bce0";
          px(x, y, c);
        }
      }
      for (let y = 10; y <= 15; y++) px(6, y, "#fff6c8");
    });
    // 炭酸の泡
    [[7, 0], [10, 5], [12, 11], [8, 14], [11, 19]].forEach(([x, o], i) => {
      const t = (f + o) % 24;
      const y = 18 - Math.floor(t * 10 / 24);
      dot(x + (t >> 2 & 1), y, i % 2 ? "#ffffff" : "#ffe890");
    });
    for (const [x, o] of [[6, 0], [9, 8], [11, 16]]) {
      const t = (f + o) % 24;
      if (t < 6) dot(x, 5 - (t >> 1), "#f2a81c");
    }
    // 縁のガラナ果実
    part(() => {
      disc(16, 7, 4, 4, "#e42c30");
      disc(16, 7, 2, 2, "#fff6ea");
      disc(16, 7, 1, 1, "#2a1420");
      px(15, 6, "#ffffff");
      px(13, 5, "#ff7a5c"); px(14, 4, "#ff7a5c"); px(19, 9, "#a81428"); px(18, 10, "#a81428");
    });
    part(() => { rect(17, 2, 3, 1, "#46c050"); rect(16, 3, 3, 1, "#248a3c"); });
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return guarana_berry_soda_8bit;
},
function(){
const beaded_curtain_arch_8bit = (() => {
  // 虹色のビーズのれん　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  // 部品ごとに濃い輪郭を付けて重ねる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = S; i < S * S - S; i++) {
      if (!top[i] && g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = K;
    }
    top.forEach((c, i) => { if (c) g[i] = c; });
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const beads = [["#f23c48", "#ff9a98"], ["#ff8a1c", "#ffc270"], ["#ffd820", "#fff29a"], ["#34c452", "#96ee96"], ["#2e86f4", "#8cc8ff"]];
    [6, 4, 3, 3, 4, 6].forEach((count, i) => {
      const x = 3 + i * 3;
      for (let j = 0; j < count; j++) {
        const y = 4 + j * 3;
        const sw = Math.round(wave(f, 48, -i * 0.8 - j * 0.45) * Math.min(1, 0.3 + j * 0.3));
        const dx = i === 5 ? Math.min(0, sw) : sw;
        const [c, hi] = beads[(j + (i < 3 ? i : 5 - i)) % 5];
        part(() => { rect(x + dx, y, 2, 2, c); px(x + dx, y, hi); });
        if (j < count - 1) px(x + dx, y + 2, "#c8a070");
      }
    });
    part(() => {
      rect(2, 2, 19, 2, "#b4682c");
      rect(3, 2, 17, 1, "#e89c50");
      px(2, 3, "#7a3c1c"); px(20, 3, "#7a3c1c");
    });
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return beaded_curtain_arch_8bit;
},
function(){
const quilt_batting_roll_8bit = (() => {
  // 中綿キルト芯のロール　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function disc(cx, cy, rx, ry, c) {
    for (let y = -ry; y <= ry; y++) {
      const w = Math.floor((rx + 0.4) * Math.sqrt(Math.max(0, 1 - (y / (ry + 0.4)) ** 2)));
      for (let x = -w; x <= w; x++) px(cx + x, cy + y, c);
    }
  }
  // 部品ごとに濃い輪郭を付けて重ねる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = S; i < S * S - S; i++) {
      if (!top[i] && g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = K;
    }
    top.forEach((c, i) => { if (c) g[i] = c; });
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const puff = Math.round((wave(f, 24) + 1) / 2);
    const lift = Math.round((wave(f, 48, -0.8) + 1) / 2 * 2);
    // めくれた端
    part(() => {
      for (let x = 8; x <= 20; x++) {
        const edge = x >= 17 ? lift : 0;
        const ripple = Math.round(wave(f, 24, x * 0.8) * 0.6);
        for (let y = 13; y <= 18 + ripple; y++) px(x, y - edge, y >= 17 + ripple ? "#b0a8d0" : y === 13 ? "#c8c2e0" : "#f4f1fc");
      }
    });
    part(() => {
      for (let x = 6; x <= 19; x++) {
        const bump = (x % 4 === 1 || x % 4 === 2) ? 1 : 0;
        for (let y = 5 - bump - puff; y <= 14; y++) {
          px(x, y, y <= 6 - puff ? "#ffffff" : y >= 13 ? "#aaa2cc" : y >= 11 ? "#d4cfea" : "#fbfaff");
        }
      }
      for (let x = 10; x <= 17; x += 4) { px(x, 8, "#d4cfea"); px(x + 1, 9, "#d4cfea"); }
    });
    part(() => {
      disc(6, 10, 4, 5 + puff, "#ece8f8");
      art(3, 7, [
        "..ssss.",
        ".s....s",
        "s..ss.s",
        "s.s..ss",
        "s.s...s",
        "s..sss.",
        ".s....."
      ], { s: "#9a90c0" });
      px(6, 10, "#726898");
    });
    if (f % 24 < 8) { dot(17, 3, "#ffd23c"); if (f % 24 < 4) { dot(16, 3, "#ffd23c"); dot(18, 3, "#ffd23c"); dot(17, 2, "#ffd23c"); } }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return quilt_batting_roll_8bit;
},
function(){
const kokyu_bowed_lute_8bit = (() => {
  // 胡弓　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 部品ごとに濃い輪郭を付けて重ねる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = S; i < S * S - S; i++) {
      if (!top[i] && g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = K;
    }
    top.forEach((c, i) => { if (c) g[i] = c; });
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const bx = Math.round((wave(f, 48) + 1) * 2);
    part(() => {
      rect(10, 2, 2, 12, "#3c2838");
      for (let y = 3; y <= 12; y++) px(10, y, "#66485e");
    });
    for (const [x, y] of [[7, 3], [12, 5], [7, 7]]) {
      part(() => { rect(x, y, 3, 2, "#a8663c"); px(x === 7 ? 7 : 14, y, "#fff0d0"); });
    }
    part(() => {
      rect(5, 11, 12, 9, "#8c4420");
      rect(5, 11, 12, 1, "#c4783c");
      rect(6, 12, 10, 7, "#ffffff");
      rect(15, 13, 1, 6, "#d8cce0");
      rect(7, 18, 9, 1, "#d8cce0");
    });
    // 弦の震え
    const v = f % 2 && Math.abs(wave(f, 24, Math.PI / 2)) > 0.5 ? 1 : 0;
    for (let y = 4; y <= 18; y += 1) px(y > 11 && y < 17 ? 10 + v : 10, y, "#e8b030");
    // 弓
    line(2 + bx, 17, 16 + bx, 14, "#6c3418");
    line(3 + bx, 18, 16 + bx, 15, "#e8c890");
    rect(2 + bx, 17, 2, 2, "#c42c38");
    for (let i = 0; i < 2; i++) {
      const t = (f + i * 24) % 48;
      if (t < 30) {
        const x = i ? 17 : 3, y = 10 - (t >> 2);
        dot(x, y + 2, "#2e86f4"); dot(x + 1, y + 2, "#2e86f4"); dot(x + 1, y + 1, "#2e86f4"); dot(x + 1, y, "#2e86f4"); dot(x + 2, y + 1, "#2e86f4");
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return kokyu_bowed_lute_8bit;
}
]);
