window.pixelBatch("8391-8bit",[
function(){
const food_turkish_simit_ring_8bit = (() => {
  // ごま輪パン　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  // 本体は 2〜20 に描き、外周の暗色アウトライン込みで端から1px以上空ける
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 20 && y <= 20) g[y * S + x] = c;
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  // 湯気や光の粒はアウトラインを付けずに重ねる
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= 21 && y <= 21) post.push([x, y, c]);
  }
  function spark(x, y, r, c, core) {
    dot(x, y, core || c);
    for (let k = 1; k <= r; k++) { dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c); }
  }
  function wave(f, p, ph = 0) { return Math.sin(f / p * Math.PI * 2 + ph); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  ell(11, 13, 9.2, 7.6, "#a85414");
  ell(11, 12.4, 8.8, 6.8, "#e08a22");
  // ねじり目
  for (let y = 5; y <= 20; y++) {
    for (let x = 2; x <= 20; x++) {
      const dx = (x - 11) / 9, dy = (y - 12.6) / 7.2;
      const r = Math.hypot(dx, dy);
      if (r > 1) continue;
      const v = Math.sin(Math.atan2(dy, dx) * 9 + r * 7);
      if (v > 0.45 && r < 0.9) px(x, y, "#ffb83c");
      else if (v < -0.75) px(x, y, "#b86018");
    }
  }
  ell(11, 12.5, 4.5, 3.5, K);
  // 中央の穴は抜く
  for (let y = 11; y <= 14; y++) for (let x = 8; x <= 14; x++) {
    if (((x - 11) / 3.6) ** 2 + ((y - 12.5) / 2.6) ** 2 <= 1) g[y * S + x] = "";
  }
  const seeds = [[6, 8], [9, 7], [12, 6], [15, 8], [17, 11], [4, 12], [6, 16], [10, 18], [14, 17], [17, 14], [6, 10], [16, 10], [12, 17], [4, 15]];
  seeds.forEach(([x, y], i) => px(x, y, (i + Math.floor(f / 4)) % 7 === 0 ? "#ffffff" : "#ffeebc"));
  const t = Math.floor(f / 6) % seeds.length;
  if (f % 6 < 3) spark(seeds[t][0], seeds[t][1], 1, "#fff4c8", "#ffffff");
  [[7, 0], [11, 3], [15, 6]].forEach(([x, seed]) => {
    for (let k = 0; k < 3; k++) {
      if (((k - Math.floor(f / 4) + seed) % 4 + 4) % 4 === 3) continue;
      dot(x + Math.round(wave(k * 8 - f + seed * 4, 24)), 3 - k, "#968db3");
    }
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
return food_turkish_simit_ring_8bit;
},
function(){
const hockey_goal_horn_light_8bit = (() => {
  // ゴール回転灯　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  // 本体は 2〜20 に描き、外周の暗色アウトライン込みで端から1px以上空ける
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 20 && y <= 20) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  // 湯気や光の粒はアウトラインを付けずに重ねる
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= 21 && y <= 21) post.push([x, y, c]);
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
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  // 赤ドーム
  for (let y = 2; y <= 11; y++) {
    const w = y < 7 ? Math.round(6 * Math.sqrt(1 - ((7 - y) / 5.6) ** 2)) : 6;
    rect(11 - w, y, w * 2 + 1, 1, "#d81c2c");
  }
  const sweep = (f % 16) - 2;
  for (let y = 3; y <= 11; y++) {
    for (let k = 0; k < 4; k++) {
      const x = 5 + sweep + k;
      const i = y * S + x;
      if (g[i]) px(x, y, k === 1 || k === 2 ? "#ffb08a" : "#ff5438");
    }
  }
  // 保護格子
  [7, 11, 15].forEach(x => { for (let y = 2; y <= 11; y++) if (g[y * S + x]) px(x, y, "#b8c0d8"); });
  rect(5, 8, 13, 1, "#dfe6f4");
  // 銀の台座
  rect(3, 12, 17, 2, "#b4bcd4");
  rect(3, 12, 17, 1, "#f2f6ff");
  [5, 9, 13, 17].forEach(x => px(x, 13, "#626a88"));
  // ホーン口
  rect(9, 14, 5, 2, "#7a82a0");
  rect(8, 16, 7, 1, "#9ca4c0");
  rect(6, 17, 11, 3, "#c8d0e4");
  rect(7, 18, 9, 2, "#3c3452");
  rect(8, 19, 7, 1, "#1c1428");
  // 閃光と音線
  if (f % 16 < 8) { dot(2, 6, "#e8202c"); dot(3, 6, "#ff6a40"); dot(3, 3, "#ff6a40"); }
  else { dot(20, 6, "#e8202c"); dot(19, 6, "#ff6a40"); dot(19, 3, "#ff6a40"); }
  const t = Math.floor(f / 3) % 4;
  if (t > 0) { dot(5 - t, 17, "#6a7298"); dot(17 + t, 17, "#6a7298"); }
  if (t > 1) { dot(5 - t, 15, "#6a7298"); dot(17 + t, 15, "#6a7298"); dot(5 - t, 19, "#6a7298"); dot(17 + t, 19, "#6a7298"); }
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
return hockey_goal_horn_light_8bit;
},
function(){
const medieval_chaperon_hood_8bit = (() => {
  // 中世の深紅頭巾　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  // 本体は 2〜20 に描き、外周の暗色アウトライン込みで端から1px以上空ける
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 20 && y <= 20) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function wave(f, p, ph = 0) { return Math.sin(f / p * Math.PI * 2 + ph); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  // 肩掛けのぎざぎざ裾
  rect(5, 9, 11, 7, "#b01830");
  rect(4, 12, 13, 4, "#b01830");
  [4, 7, 10, 13].forEach(x => { rect(x, 16, 3, 1, "#b01830"); px(x + 1, 17, "#b01830"); px(x + 1, 18, "#8a0c28"); });
  [7, 13].forEach(x => line(x, 11, x - 1, 15, "#7a0a24"));
  rect(4, 15, 13, 1, "#ffc933");
  // 顔の開口
  ell(10, 11, 3.2, 3.4, "#34081c");
  ell(10, 12, 2, 2, "#1c0412");
  // 巻き輪
  ell(10, 6, 8, 4, "#c81c34");
  ell(9, 5, 6, 2.2, "#f04048");
  ell(10, 6, 2.6, 1.2, "#6a0a22");
  [[5, 8], [8, 9], [11, 9], [14, 8], [16, 6], [3, 6]].forEach(([x, y]) => { px(x, y, "#8a0c28"); px(x + 1, y - 1, "#8a0c28"); });
  px(6, 4, "#ff8070"); px(7, 3, "#ff8070");
  rect(5, 8, 2, 2, "#ffc933"); px(5, 8, "#fff3a0");
  // 垂れ尾布
  for (let y = 6; y <= 19; y++) {
    const amp = Math.min(1.6, (y - 6) / 6);
    const x = Math.round(16 + wave(f - y * 2.4, 24) * amp);
    if (y > 8) px(x - 1, y, K);
    px(x, y, "#f04048"); px(x + 1, y, "#c81c34"); px(x + 2, y, "#8a0c28");
    if (y === 17) rect(x, y, 3, 1, "#ffc933");
    if (y === 19) { g[y * S + x + 1] = ""; }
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
return medieval_chaperon_hood_8bit;
},
function(){
const russian_mors_berry_cup_8bit = (() => {
  // ベリーのモルス杯　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  // 本体は 2〜20 に描き、外周の暗色アウトライン込みで端から1px以上空ける
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 20 && y <= 20) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  // 湯気や光の粒はアウトラインを付けずに重ねる
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= 21 && y <= 21) post.push([x, y, c]);
  }
  function spark(x, y, r, c, core) {
    dot(x, y, core || c);
    for (let k = 1; k <= r; k++) { dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c); }
  }
  function wave(f, p, ph = 0) { return Math.sin(f / p * Math.PI * 2 + ph); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  // ガラス杯と取っ手
  art(16, 9, ["gg.", "..g", "..g", "..g", ".g.", "g.."], { g: "#bfe4f8" });
  rect(4, 5, 12, 11, "#d4f0ff");
  rect(5, 16, 10, 2, "#d4f0ff");
  rect(7, 18, 6, 1, "#9cc8e8");
  rect(5, 19, 10, 1, "#d4f0ff");
  // 果汁
  const tilt = wave(f, 24);
  for (let x = 5; x <= 14; x++) {
    const top = 8 + Math.round(tilt * (x - 9.5) / 6);
    for (let y = top; y <= 16; y++) px(x, y, y === top ? "#ff7090" : y < 13 ? "#d01848" : "#8c0a38");
  }
  // 氷
  const b = Math.round(wave(f, 48));
  rect(6, 8 + b, 3, 3, "#ffa8c0"); px(6, 8 + b, "#ffffff"); px(7, 8 + b, "#ffe0ea");
  rect(11, 9 - b, 3, 3, "#ff88a8"); px(11, 9 - b, "#ffffff"); px(12, 9 - b, "#ffe0ea");
  // 沈むクランベリー
  [[6, 14], [9, 15], [12, 14], [8, 13], [11, 16]].forEach(([x, y]) => {
    rect(x, y, 2, 2, "#ff2838"); px(x, y, "#ffc0b0"); px(x + 1, y + 1, "#a80820");
  });
  rect(4, 5, 12, 1, "#ffffff");
  rect(4, 6, 1, 9, "#ffffff");
  // ミントと匙
  line(13, 7, 17, 3, "#e8b040"); px(18, 2, "#ffe070"); px(17, 2, "#ffe070"); px(18, 3, "#e8b040");
  rect(4, 3, 3, 2, "#4cb848"); px(5, 2, "#8ce060"); px(4, 3, "#8ce060"); px(7, 4, "#2e8834");
  // 水滴
  const t = f % 24;
  dot(5, 8 + Math.floor(t / 3), "#ffffff");
  dot(14, 12 + Math.floor(((f + 12) % 24) / 5), "#ffffff");
  if (f % 16 < 5) spark(2, 9, 1, "#48b0f0", "#ffffff");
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
return russian_mors_berry_cup_8bit;
},
function(){
const toy_pretend_postbox_8bit = (() => {
  // おままごと郵便箱　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  // 本体は 2〜20 に描き、外周の暗色アウトライン込みで端から1px以上空ける
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 20 && y <= 20) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  // 湯気や光の粒はアウトラインを付けずに重ねる
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= 21 && y <= 21) post.push([x, y, c]);
  }
  function spark(x, y, r, c, core) {
    dot(x, y, core || c);
    for (let k = 1; k <= r; k++) { dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c); }
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  // 丸屋根のポスト
  ell(10, 6, 6.6, 4.4, "#ff5c48");
  ell(9, 4.6, 4, 2, "#ff9078");
  rect(4, 7, 13, 9, "#e02830");
  rect(14, 7, 3, 9, "#a8142c");
  rect(3, 7, 15, 1, "#ff9078");
  rect(9, 2, 3, 1, "#ffc933");
  rect(6, 9, 9, 2, "#ffc933");
  rect(7, 10, 7, 1, "#34081c");
  // 旗
  const t = f;
  const flag = Math.round(pulse(t, 22, 26, 36, 42) * 3);
  rect(18, 8, 1, 6, "#8a6a40");
  rect(18, 8 - flag, 3, 3, "#ffd23c"); px(18, 8 - flag, "#fff3a0");
  // 投函される封筒（口より下だけ見える）
  const env = (x, y) => {
    rect(x, y, 5, 4, "#fffaf0");
    px(x + 1, y, "#c8c0d8"); px(x + 2, y + 1, "#c8c0d8"); px(x + 3, y, "#c8c0d8");
    px(x + 2, y + 2, "#f0386a");
    rect(x, y + 3, 5, 1, "#d8d0e4");
  };
  if (t >= 6 && t < 26) {
    const k = Math.min(1, (t - 6) / 16);
    const y = Math.round(16 - k * 6);
    rect(7, Math.max(11, y - 1), 7, Math.max(0, y + 5 - Math.max(11, y - 1)), K);
    for (let j = 0; j < 4; j++) {
      const row = y + j;
      if (row < 11) continue;
      rect(8, row, 5, 1, j === 3 ? "#d8d0e4" : "#fffaf0");
      if (j === 2) px(10, row, "#f0386a");
      if (j === 1) px(10, row, "#c8c0d8");
    }
  }
  // 手前の封筒三枚
  env(2, 16); env(14, 16);
  if (t < 6 || t >= 36) env(8, 17 - (t >= 36 && t < 40 ? 1 : 0));
  rect(7, 16, 1, 4, K); rect(13, 16, 1, 4, K);
  if (flag > 2) spark(19, 3, 1, "#f5a800", "#fff6b0");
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
return toy_pretend_postbox_8bit;
},
function(){
const porcelain_bird_trinket_box_8bit = (() => {
  // 小鳥の白磁小箱　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  // 本体は 2〜20 に描き、外周の暗色アウトライン込みで端から1px以上空ける
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 20 && y <= 20) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  // 湯気や光の粒はアウトラインを付けずに重ねる
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= 21 && y <= 21) post.push([x, y, c]);
  }
  function spark(x, y, r, c, core) {
    dot(x, y, core || c);
    for (let k = 1; k <= r; k++) { dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c); }
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  const open = Math.round(pulse(f, 10, 18, 30, 38) * 3);
  // 箱と脚
  rect(3, 14, 17, 3, "#f6f4fc");
  rect(4, 17, 15, 1, "#f6f4fc");
  rect(6, 18, 11, 1, "#d4d0e6");
  rect(16, 14, 4, 3, "#d4d0e6");
  rect(3, 14, 17, 1, "#35204a");
  rect(3, 15, 17, 1, "#ffc933");
  [[5, 19], [11, 19], [17, 19]].forEach(([x, y]) => { rect(x - 1, y, 3, 1, "#e8a820"); px(x, y + 1, "#b97a14"); });
  [[7, 16], [11, 16], [15, 16]].forEach(([x, y], i) => { px(x, y, i === 1 ? "#3888e0" : "#f080a8"); px(x - 1, y, "#ffc933"); px(x + 1, y, "#ffc933"); });
  // 中の黄金光
  if (open > 0) {
    rect(4, 14 - open, 15, open, "#ffd23c");
    rect(8, 14 - open, 7, open, "#fff6a8");
  }
  // 蓋
  const top = 10 - open;
  rect(5, top + 1, 13, 1, "#ffffff");
  rect(4, top + 2, 15, 1, "#ffffff");
  rect(15, top + 2, 4, 1, "#d4d0e6");
  rect(7, top, 9, 1, "#ffffff");
  rect(3, top + 3, 17, 1, "#ffc933");
  rect(5, top + 3, 3, 1, "#fff3a0");
  // 青い小鳥
  const hop = f % 48 >= 40 && f % 48 < 44 ? 1 : 0;
  const by = Math.max(2, top - 6 - hop);
  art(6, by, [
    "...KKKK....",
    "..KbbbbK...",
    ".KbkbbbK...",
    "KyybbbBBKK.",
    ".KwwbBBBBdK",
    "..KwwwBBKdd",
    "...KKyKyK.."
  ], { b: "#3ca0f0", B: "#1c68cc", d: "#14408c", y: "#ffb020", w: "#f4f8ff", k: K, K: K });
  if (open > 1) {
    const s = f % 8;
    dot(2, 12 - s / 2, "#f5a800"); dot(20, 10 + (s > 3 ? 1 : 0), "#f5a800");
    if (s < 4) spark(19, 4, 1, "#f5a800", "#fff6b0");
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
return porcelain_bird_trinket_box_8bit;
},
function(){
const raw_flax_linen_sheaf_8bit = (() => {
  // 亜麻の繊維束　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  // 本体は 2〜20 に描き、外周の暗色アウトライン込みで端から1px以上空ける
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 20 && y <= 20) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  // 湯気や光の粒はアウトラインを付けずに重ねる
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= 21 && y <= 21) post.push([x, y, c]);
  }
  function wave(f, p, ph = 0) { return Math.sin(f / p * Math.PI * 2 + ph); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  const sw = wave(f, 48);
  const col = ["#d89c30", "#ffe488", "#f0c450"];
  // 上の穂先（先端ほど大きくなびく）
  for (let y = 2; y <= 10; y++) {
    const t = (10 - y) / 8;
    const w = Math.round(2.5 + t * 5.5);
    const bend = Math.round((sw * 1.4 + wave(f - y * 3, 24) * 0.5) * t);
    for (let i = -w; i <= w; i++) {
      const u = Math.round((i / w) * 6) + 6;
      if (y === 2 && u % 2) continue;
      px(11 + i + bend, y, y < 4 ? "#fff2b0" : col[u % 3]);
    }
  }
  // 下の束先
  for (let y = 14; y <= 20; y++) {
    const t = (y - 14) / 6;
    const w = Math.round(3 + t * 5);
    const bend = Math.round(wave(f, 48, -1) * t);
    for (let i = -w; i <= w; i++) {
      const u = Math.round((i / w) * 6) + 6;
      if (y === 20 && u % 2 === 0) continue;
      px(11 + i + bend, y, y > 18 ? "#c8902c" : col[(u + 1) % 3]);
    }
  }
  // ねじった結び
  rect(7, 11, 9, 3, "#c85a28");
  rect(7, 11, 9, 1, "#f08840");
  [8, 11, 14].forEach(x => { px(x, 12, "#f08840"); px(x + 1, 13, "#8c3418"); });
  px(16, 14, "#c85a28"); px(17, 15, "#c85a28"); px(17, 16 + (sw > 0 ? 0 : 1), "#8c3418");
  const t = f % 24;
  if (t < 12) dot(8 + t * 0.6, 9 - t * 0.6, "#ffffff");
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
return raw_flax_linen_sheaf_8bit;
},
function(){
const chinese_bianzhong_bells_8bit = (() => {
  // 朱塗りの編鐘　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  // 本体は 2〜20 に描き、外周の暗色アウトライン込みで端から1px以上空ける
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 20 && y <= 20) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  // 湯気や光の粒はアウトラインを付けずに重ねる
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= 21 && y <= 21) post.push([x, y, c]);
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
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  // 朱塗りの二段枠
  [2, 19].forEach(x => { rect(x, 4, 2, 15, "#d8242c"); rect(x, 4, 1, 15, "#ff5a48"); rect(x, 19, 2, 2, "#8c1020"); });
  rect(2, 4, 19, 2, "#d8242c"); rect(2, 4, 19, 1, "#ff5a48");
  rect(4, 12, 15, 1, "#d8242c");
  [6, 11, 16].forEach(x => px(x, 4, "#ffd23c"));
  // 龍頭飾り
  art(2, 2, ["y.y", "yyy"], { y: "#ffc933" });
  art(18, 2, ["y.y", "yyy"], { y: "#ffc933" });
  px(11, 3, "#ffc933"); px(11, 2, "#fff3a0");
  // 六つの青銅鐘（左上から順に揺れる）
  const hit = Math.floor(f / 8);
  [[6, 6], [11, 6], [16, 6], [6, 13], [11, 13], [16, 13]].forEach(([x, y], i) => {
    const t = f % 8;
    const dx = i === hit ? [0, 1, 1, 0, -1, -1, 0, 0][t] : 0;
    px(x, y, "#ffc933");
    rect(x - 1 + dx, y + 1, 3, 2, "#2e9c80");
    rect(x - 1 + dx, y + 3, 3, 1, "#2e9c80");
    rect(x - 2 + dx, y + 4, 5, 1, "#2e9c80");
    rect(x - 1 + dx, y + 1, 1, 3, "#86e4bc");
    px(x - 2 + dx, y + 4, "#86e4bc");
    rect(x + 1 + dx, y + 2, 1, 2, "#186458"); px(x + 2 + dx, y + 4, "#186458");
    px(x + dx, y + 2, "#ffd23c");
    px(x + dx, y + 4, "#d8b040");
    if (i === hit) {
      const r = 3 + Math.floor(t / 3);
      [[-r, 2], [r, 2], [-r, 4], [r, 4]].forEach(([ox, oy]) => dot(x + ox, y + oy - (t > 4 ? 1 : 0), "#ffdc30"));
      if (t < 4) { px(x + dx, y + 2, "#fff8c0"); px(x + dx, y + 3, "#fff8c0"); }
    }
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
return chinese_bianzhong_bells_8bit;
},
function(){
const rattlesnake_tail_rattle_8bit = (() => {
  // ガラガラヘビの尾　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  // 本体は 2〜20 に描き、外周の暗色アウトライン込みで端から1px以上空ける
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 20 && y <= 20) g[y * S + x] = c;
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  // 湯気や光の粒はアウトラインを付けずに重ねる
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= 21 && y <= 21) post.push([x, y, c]);
  }
  function wave(f, p, ph = 0) { return Math.sin(f / p * Math.PI * 2 + ph); }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  // うろこの尾の付け根
  ell(4, 16.5, 2.4, 3.6, "#8c5c34");
  ell(5, 15.5, 2, 3.2, "#8c5c34");
  [[3, 15], [5, 17], [4, 19], [6, 14]].forEach(([x, y]) => px(x, y, "#4a2c1c"));
  [[4, 14], [3, 17], [5, 15]].forEach(([x, y]) => px(x, y, "#d8a868"));
  // 八段の輪節（山と谷を交互に並べて段差を作り、震えが先端へ伝わる）
  const power = 0.45 + 0.55 * pulse(f, 0, 8, 30, 46);
  const cy = [14.5, 13.5, 12.5, 11.5, 10, 9, 7.5, 6];
  const half = [4, 4, 3, 3, 3, 2, 2, 1];
  for (let k = 0; k < 8; k++) {
    const x = 6 + k * 2 - (k === 7 ? 0 : 0);
    const y = Math.round(cy[k] + wave(f, 4, -k * 1.1) * power * (k / 5));
    const h = half[k];
    for (let j = -h; j <= h; j++) {
      px(x, y + j, j < -h / 3 ? "#fff6da" : j > h / 3 ? "#b89058" : "#ecd09a");
    }
    for (let j = -Math.max(0, h - 1); j <= Math.max(0, h - 1); j++) px(x + 1, y + j, "#8a5c34");
  }
  // 音線
  const c = "#6a6294";
  const o = Math.floor(f / 2) % 3;
  if (power > 0.6) {
    [[13, 6], [12, 5], [11, 4]].forEach(([x, y]) => dot(x - o, y - o, c));
    [[18, 12], [19, 13], [20, 14]].forEach(([x, y]) => dot(x + (o > 1 ? 1 : 0), y + o, c));
    if (f % 8 < 4) { dot(16, 2, c); dot(16, 3, c); dot(12, 17, c); dot(12, 18, c); }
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
return rattlesnake_tail_rattle_8bit;
},
function(){
const rummikub_color_tile_rack_8bit = (() => {
  // 色記号牌のタイル立て　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  // 本体は 2〜20 に描き、外周の暗色アウトライン込みで端から1px以上空ける
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 20 && y <= 20) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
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
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  // 木製スタンド
  rect(2, 3, 2, 18, "#c07830"); rect(19, 3, 2, 18, "#c07830");
  rect(2, 3, 1, 18, "#f0ac58"); rect(19, 3, 1, 18, "#f0ac58");
  rect(4, 5, 15, 5, "#6a3818"); rect(4, 13, 15, 5, "#6a3818");
  rect(4, 10, 15, 2, "#e09844"); rect(4, 10, 15, 1, "#ffc878");
  rect(4, 18, 15, 2, "#e09844"); rect(4, 18, 15, 1, "#ffc878");
  const ink = ["#e02430", "#1c64d8", "#f0a000", "#35204a"];
  const shapes = [
    [".#.", "###", ".#."],
    [".#.", "###", "###"],
    ["###", "#.#", "###"],
    ["#.#", ".#.", "#.#"]
  ];
  const hop = Math.floor(f / 6);
  for (let i = 0; i < 8; i++) {
    const col = i % 4, row = i < 4 ? 0 : 1;
    const x = 4 + col * 4;
    const up = i === hop ? [1, 2, 3, 3, 2, 1][f % 6] : 0;
    const y = (row ? 13 : 5) - up;
    rect(x - 1, y - 1, 5, 1, K);
    rect(x, y, 3, 5, "#fff8e4");
    const n = (col + row * 2) % 4;
    art(x, y + 1, shapes[n], { "#": ink[n] });
    if (col < 3) rect(x + 3, y, 1, 5, K);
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
return rummikub_color_tile_rack_8bit;
}
]);
