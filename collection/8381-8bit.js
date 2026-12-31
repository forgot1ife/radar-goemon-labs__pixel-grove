window.pixelBatch("8381-8bit",[
function(){
const river_chain_ferry_8bit = (() => {
  // 鉄鎖の渡し船　12fps・48コマ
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
  const dx = Math.round(wave(f, 48));
  const bob = f % 24 < 12 ? 0 : 1;
  // 川面
  rect(2, 17, 19, 4, "#2a8fdc");
  rect(2, 19, 19, 2, "#1a66b4");
  for (let x = 2; x <= 20; x++) {
    if ((x + Math.floor(f / 3)) % 8 < 3) px(x, 18, "#a8e6ff");
    if ((x + 24 - Math.floor(f / 4)) % 6 < 2) px(x, 20, "#5cc0f0");
  }
  // 船体と渡り板
  const y = bob;
  rect(4 + dx, 13 + y, 15, 2, "#c98440");
  rect(5 + dx, 15 + y, 13, 2, "#8c5028");
  rect(4 + dx, 13 + y, 15, 1, "#f0b868");
  [7, 11, 15].forEach(x => px(x + dx, 16 + y, "#5e3220"));
  line(3 + dx, 13 + y, 2 + dx, 11 + y, "#e23a34"); line(4 + dx, 13 + y, 3 + dx, 11 + y, "#ff6a50");
  line(19 + dx, 13 + y, 20 + dx, 11 + y, "#e23a34"); line(18 + dx, 13 + y, 19 + dx, 11 + y, "#ff6a50");
  // 小屋と旗柱
  rect(13 + dx, 6 + y, 4, 7, "#ffe0ac");
  rect(12 + dx, 4 + y, 6, 2, "#e23a34"); rect(13 + dx, 3 + y, 4, 1, "#ff6a50");
  rect(14 + dx, 7 + y, 2, 3, "#3d7fc0"); px(14 + dx, 7 + y, "#bfe8ff");
  // 鉄鎖
  for (let x = 2; x <= 20; x++) {
    const link = (x + Math.floor(f / 2)) % 4;
    if (link === 0) { px(x, 9, "#c4cade"); px(x, 10, "#3f4258"); px(x, 11, "#c4cade"); }
    else if (link === 1) { px(x, 9, "#eef1fa"); px(x, 10, "#3f4258"); px(x, 11, "#868ca8"); }
    else if (link === 2) { px(x, 9, "#c4cade"); px(x, 10, "#3f4258"); px(x, 11, "#868ca8"); }
    else px(x, 10, "#eef1fa");
  }
  // 案内輪
  rect(7 + dx, 11 + y, 2, 2, "#5e3220");
  const cx = 8 + dx, cy = 9 + y;
  ell(cx, cy, 3.3, 3.3, K);
  ell(cx, cy, 2.6, 2.6, "#ffc933");
  ell(cx, cy, 1.5, 1.5, "#6a3c1c");
  const a = f / 24 * Math.PI * 2;
  for (let k = -2; k <= 2; k++) {
    px(cx + Math.cos(a) * k, cy + Math.sin(a) * k, "#fff0a0");
  }
  px(cx, cy, "#8a5a10");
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
return river_chain_ferry_8bit;
},
function(){
const korean_hanok_pavilion_8bit = (() => {
  // 韓屋の小亭　12fps・48コマ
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
  // 反り屋根
  art(2, 2, [
    ".....rrrrrrrrr.....",
    "......LdLdLdL......",
    "r....LdLdLdLdL....r",
    "rr..LLdLdLdLdLL..rr",
    ".rLLdLdLdLdLdLdLLr.",
    "..rrrrrrrrrrrrrrr..",
    "....e.e.e.e.e.e...."
  ], { r: "#454a62", L: "#8c93ae", d: "#585e7a", e: "#d8dcea" });
  // 柱と格子戸
  rect(4, 9, 15, 7, "#8a4a2c");
  const lamp = wave(f, 48) > -0.2 ? "#ffd45a" : "#ffbc3c";
  rect(6, 9, 11, 6, lamp);
  rect(9, 10, 5, 3, "#fff0a8");
  [6, 8, 11, 14, 16].forEach(x => rect(x, 9, 1, 6, "#a85a2a"));
  rect(6, 12, 11, 1, "#a85a2a");
  rect(11, 9, 1, 6, "#6a3420");
  // 高い縁側と礎石
  rect(2, 15, 19, 2, "#d89048");
  rect(2, 15, 19, 1, "#f4b468");
  [3, 7, 11, 15, 19].forEach(x => px(x, 16, "#8a4a2c"));
  [3, 10, 18].forEach(x => { px(x, 17, "#7a3e26"); rect(x - 1, 18, 3, 2, "#b4b0bc"); px(x - 1, 18, "#dedbe4"); });
  // 灯りの明滅と舞う葉
  const gx = 7 + Math.floor(f / 12) % 3 * 3;
  px(gx, 10, "#fffbe0"); px(gx + 1, 11, "#fffbe0");
  const lx = 3 + Math.floor(f / 6), ly = 2 + Math.floor(f / 12);
  if (f < 18) dot(lx - 1, ly - 1, "#f0802c");
  if (f >= 30) dot(21 - Math.floor((f - 30) / 3), 17 + Math.floor((f - 30) / 6), "#f0802c");
  // 風鈴
  const s = Math.round(wave(f, 24));
  px(19, 8, "#5a3a20");
  rect(18 + s, 9, 2, 2, "#ffc933"); px(18 + s, 9, "#fff0a0");
  px(19 + s, 11, "#e23a34"); px(19 + s, 12, "#e23a34");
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
return korean_hanok_pavilion_8bit;
},
function(){
const clockmaker_pauldrons_8bit = (() => {
  // 時計師の肩鎧　12fps・48コマ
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
  // 重ね板
  for (let y = 3; y <= 11; y++) {
    const w = Math.round(9 * Math.sqrt(1 - ((11 - y) / 9) ** 2));
    rect(11 - w, y, w * 2 + 1, 1, "#d8a234");
  }
  line(5, 6, 9, 3, "#ffe680"); line(3, 9, 4, 7, "#ffe680");
  rect(2, 11, 19, 1, "#ffe680");
  rect(2, 12, 19, 1, "#35204a");
  rect(2, 13, 19, 1, "#e8b440");
  rect(3, 14, 17, 1, "#35204a");
  rect(4, 15, 15, 1, "#c8862c");
  [3, 6, 16, 19].forEach(x => px(x, 13, "#fff3c0"));
  [5, 17].forEach(x => px(x, 15, "#fff3c0"));
  // 文字盤
  ell(11, 8, 4.4, 4.4, "#6a3c1c");
  ell(11, 8, 3.4, 3.4, "#fff6dc");
  [[11, 5], [14, 8], [11, 11], [8, 8]].forEach(([x, y]) => px(x, y, "#b08040"));
  const a = f / 48 * Math.PI * 2 - Math.PI / 2;
  line(11, 8, 11 + Math.cos(a) * 2.6, 8 + Math.sin(a) * 2.6, "#35204a");
  line(11, 8, 12.6, 7.4, "#35204a");
  px(11, 8, "#e23a34");
  // 振り子
  const s = wave(f, 24);
  line(11, 16, 11 + s * 3, 17, "#c88c2c");
  const bx = Math.round(11 + s * 4);
  rect(bx - 1, 18, 3, 2, "#ffc933"); px(bx - 1, 18, "#fff3a0"); px(bx + 1, 19, "#b97a14");
  if (Math.abs(s) > 0.95) dot(bx + (s > 0 ? 3 : -3), 18, "#c88c2c");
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
return clockmaker_pauldrons_8bit;
},
function(){
const staghorn_sumac_velvet_8bit = (() => {
  // ビロード穂の枝　12fps・48コマ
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
  const sw = Math.round(wave(f, 48));
  line(11, 14, 10, 20, "#8a5230"); line(12, 14, 11, 20, "#6a3822");
  // 羽状の葉
  const leaf = (x0, y0, x1, y1, a, b) => {
    for (let i = 0; i <= 3; i++) {
      const t = i / 3;
      const x = Math.round(x0 + (x1 - x0) * t), y = Math.round(y0 + (y1 - y0) * t);
      rect(x - 1, y - 1, 2, 2, a); px(x, y, b);
      px(x, y - 2, a);
    }
    line(x0, y0, x1, y1, "#ffd05a");
  };
  leaf(10, 14, 3, 10 + sw, "#f07a1e", "#ffae38");
  leaf(12, 14, 19, 10 - sw, "#e85a1e", "#ff8a30");
  leaf(10, 16, 3, 17 - sw, "#8ab832", "#b6dc4c");
  leaf(12, 16, 19, 17 + sw, "#c84420", "#f0702c");
  // 円錐の実穂
  const widths = [0, 1, 1, 2, 2, 3, 3, 3, 3, 3, 2, 2, 1];
  widths.forEach((w, j) => {
    const x = 11 + (j < 3 ? Math.round(sw * 0.6) : 0);
    for (let i = -w; i <= w; i++) {
      const y = 2 + j;
      let c = i < 0 ? "#e8252e" : i > 1 ? "#8c0c28" : "#c0142c";
      if ((i + j) % 2 === 0 && i <= 0) c = "#ff5a48";
      px(x + i, y, c);
    }
  });
  const t = f % 24;
  px(10, 13 - Math.floor(t / 2.4), "#ffd0a0"); px(9, 13 - Math.floor(t / 2.4), "#ff9a70");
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
return staghorn_sumac_velvet_8bit;
},
function(){
const mon_origami_boat_kelpie_8bit = (() => {
  // 折り紙舟の水馬精　12fps・48コマ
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
  const b = Math.round(wave(f, 24));
  // 水面
  rect(3, 19, 17, 1, "#48c0f0");
  for (let x = 3; x <= 19; x++) if ((x + Math.floor(f / 3)) % 5 < 2) px(x, 19, "#c8f4ff");
  rect(6, 20, 11, 1, "#2080d0");
  // 水馬精
  const y = b;
  art(5, 3 + y, [
    "..p....p.....",
    "..aa..aaMM...",
    "..AAAAAAMMM..",
    ".AAAAAAAAMMm.",
    ".AkAAAkAAMMm.",
    "AAkAAAkAAAMMm",
    "APAAAAAPAAMm.",
    ".AAAnAnAAAMMm",
    "..aaaaaAAMm..",
    "....AAAAAM..."
  ], { p: "#ff9ab8", a: "#62c8ec", A: "#b8f0ff", M: "#2ea8ee", m: "#1670c8", k: K, P: "#ff8fa8", n: "#3888b8" });
  px(8, 6 + y, "#ffffff"); px(12, 6 + y, "#ffffff");
  // 紙の舟
  for (let j = 0; j < 6; j++) {
    rect(2 + j, 13 + j + y, 19 - j * 2, 1, j === 0 ? "#ffffff" : "#e4e6f4");
  }
  for (let j = 0; j < 5; j++) {
    rect(11, 13 + j + y, 9 - j, 1, "#bcc0dc");
    rect(11 - j, 13 + j + y, j * 2 + 1, 1, "#ffffff");
  }
  rect(9, 13 + y, 2, 1, "#62c8ec"); rect(13, 13 + y, 2, 1, "#62c8ec");
  line(11, 13 + y, 11, 17 + y, "#a8acd0");
  if (f % 16 < 8) { dot(3, 8, "#2ea8ee"); dot(19, 4, "#48c0f0"); }
  else { dot(2, 6, "#48c0f0"); dot(20, 9, "#2ea8ee"); }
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
return mon_origami_boat_kelpie_8bit;
},
function(){
const ceramic_egg_coddler_cup_8bit = (() => {
  // 半熟卵の陶器カップ　12fps・48コマ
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
  // 輪の取っ手と銀蓋
  art(9, 2, [".ggg.", "g...s", ".gss."], { g: "#dfe6f4", s: "#8a93b0" });
  rect(7, 5, 9, 1, "#eef2fc");
  rect(5, 6, 13, 2, "#b4bcd4");
  rect(5, 6, 3, 1, "#ffffff");
  rect(4, 8, 15, 2, "#8a93b0");
  rect(4, 8, 15, 1, "#d0d8ea");
  // 白磁の胴
  rect(5, 10, 13, 6, "#fbf8f2");
  rect(6, 16, 11, 2, "#fbf8f2");
  rect(15, 10, 3, 6, "#d8d4e4"); rect(14, 16, 3, 2, "#d8d4e4");
  rect(8, 18, 7, 1, "#d8d4e4");
  rect(6, 19, 11, 1, "#e0b040");
  rect(5, 10, 13, 1, "#e0b040");
  // 花柄
  const flower = (x, y, a) => {
    px(x - 1, y, a); px(x + 1, y, a); px(x, y - 1, a); px(x, y + 1, a); px(x, y, "#ffd23c");
  };
  flower(11, 13, "#f0508a");
  flower(7, 14, "#7a78e8");
  flower(15, 13, "#5aa8f0");
  [[9, 16], [10, 16], [13, 16], [14, 15], [9, 12]].forEach(([x, y]) => px(x, y, "#4cae58"));
  const t = Math.floor(f / 8) % 6;
  px(6 + t * 2, 9, "#ffffff");
  // 湯気
  [[3, 0, 1], [19, 8, -1]].forEach(([x, off, dir]) => {
    for (let k = 0; k < 6; k++) {
      if (((k - Math.floor((f + off) / 3)) % 6 + 6) % 6 >= 4) continue;
      dot(x + Math.round(wave(k * 4 - f / 2, 16)) * dir, 7 - k, "#968db3");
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
return ceramic_egg_coddler_cup_8bit;
},
function(){
const fx_alchemical_transmute_8bit = (() => {
  // 錬金の変成光　12fps・48コマ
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
  // 紫の渦
  ell(11, 17.5, 9, 2.8, "#4a1c88");
  ell(11, 17, 8.4, 2.4, "#8a38d0");
  const spin = f / 24 * Math.PI * 2;
  for (let y = 15; y <= 19; y++) {
    for (let x = 3; x <= 19; x++) {
      const dx = (x - 11) / 8.4, dy = (y - 17) / 2.4;
      const r = Math.hypot(dx, dy);
      if (r <= 1 && Math.cos(2 * (Math.atan2(dy, dx) - spin) + r * 6) > 0.4) px(x, y, "#e690ff");
    }
  }
  px(11, 17, "#ffffff");
  // 弾み上がる泡（上ほど金色へ変わる）
  [[7, 0, 2.3], [14, 16, 2.3], [10, 32, 1.6]].forEach(([x, off, r]) => {
    const t = ((f + off) % 48) / 48;
    const y = 15 - t * 8;
    const bx = x + Math.round(wave(t * 48, 24)) + Math.round((11 - x) * t);
    const c = t < 0.4 ? "#b85ae8" : t < 0.7 ? "#f078b0" : "#ffc228";
    ell(bx, y, r, r, c);
    px(bx - 1, y - 1, "#ffffff");
  });
  // 頂点の四芒星
  const k = (f % 16) / 16;
  const big = k < 0.5;
  art(8, 2, big ? [
    "...y...",
    "...y...",
    "..yWy..",
    "yyWWWyy",
    "..yWy..",
    "...y...",
    "...y..."
  ] : [
    ".......",
    "...y...",
    "...y...",
    ".yyWyy.",
    "...y...",
    "...y...",
    "......."
  ], { y: "#ffb400", W: "#fff6b0" });
  const s = f % 16;
  spark(4 - (s > 8 ? 1 : 0), 5 + s / 4, s % 8 < 4 ? 1 : 0, "#f5a800", "#ffe04a");
  spark(18, 9 - s / 4, s % 8 < 4 ? 0 : 1, "#f5a800", "#ffe04a");
  dot(16, 3 + (s > 8 ? 1 : 0), "#a848e0"); dot(5, 11, s < 8 ? "#a848e0" : "#ffb400");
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
return fx_alchemical_transmute_8bit;
},
function(){
const hospital_oxygen_flowmeter_8bit = (() => {
  // 酸素流量計　12fps・48コマ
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
  // 壁の取付板
  rect(4, 3, 15, 15, "#c2cade");
  rect(4, 3, 15, 1, "#eef2fc");
  rect(17, 4, 2, 14, "#98a2bc");
  [[5, 5], [16, 5], [5, 14], [16, 14]].forEach(([x, y]) => px(x, y, "#6a7390"));
  // 真鍮の接続口
  rect(9, 2, 5, 2, "#ffc933"); rect(9, 2, 2, 1, "#fff3a0");
  rect(7, 4, 9, 1, "#d89a20");
  // 透明管
  rect(7, 5, 9, 10, "#4a5578");
  rect(8, 5, 7, 10, "#bfeaff");
  rect(8, 5, 1, 10, "#ffffff");
  rect(14, 5, 1, 10, "#7cc0ec");
  [6, 8, 10, 12].forEach(y => rect(13, y, 2, 1, "#2a4a80"));
  const by = Math.round(9.5 - wave(f, 48) * 2.5 - wave(f, 12) * 0.5);
  ell(11, by + 0.5, 2, 2, "#7a84a4");
  rect(10, by - 1, 2, 2, "#dfe6f4"); px(10, by - 1, "#ffffff");
  // 下部と緑つまみ
  rect(7, 15, 9, 1, "#d89a20"); rect(7, 15, 3, 1, "#fff3a0");
  rect(7, 16, 9, 4, "#22a85a");
  rect(7, 16, 9, 1, "#78e890");
  const off = Math.floor((wave(f, 48, 0.6) + 1) * 2.5);
  for (let x = 7; x <= 15; x++) if ((x + off) % 3 === 0) rect(x, 17, 1, 3, "#0e6c40");
  rect(16, 17, 3, 2, "#3cc070"); rect(18, 18, 2, 3, "#22a85a");
  if (f % 24 < 8) { dot(2, 8, "#48a8e8"); dot(2, 11, "#48a8e8"); }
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
return hospital_oxygen_flowmeter_8bit;
},
function(){
const web_font_ligature_blend_8bit = (() => {
  // 合字の書体装飾　12fps・48コマ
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
  // 青い丸輪
  ell(7, 12, 5.4, 5.6, "#1668d8");
  ell(6.6, 11.6, 4.6, 4.8, "#38a0ff");
  ell(7, 12, 2.4, 2.6, "#123a8c");
  for (let y = 10; y <= 14; y++) for (let x = 5; x <= 9; x++) {
    if (((x - 7) / 1.6) ** 2 + ((y - 12) / 1.8) ** 2 <= 1) px(x, y, "#eaf4ff");
  }
  // 緑の曲線
  const curve = [[19, 6], [18, 5], [17, 4], [16, 4], [15, 4], [14, 5], [13, 6], [13, 7], [13, 8], [14, 9], [15, 10], [16, 11], [17, 12], [18, 13], [18, 14], [18, 15], [17, 16], [16, 17], [15, 17], [14, 17], [13, 16], [12, 15]];
  curve.forEach(([x, y]) => rect(x, y, 2, 2, "#1ea860"));
  curve.forEach(([x, y]) => px(x, y, "#68e890"));
  // 金のリボン橋
  const bridge = [[6, 7], [7, 7], [8, 7], [9, 8], [10, 9], [11, 10], [11, 11], [12, 12], [13, 13], [14, 13], [15, 13]];
  const glint = Math.floor(f / 3) % 16;
  bridge.forEach(([x, y], i) => {
    rect(x, y, 2, 2, "#e89a10");
    px(x, y, Math.abs(i - glint) <= 1 ? "#ffffff" : "#ffd63c");
  });
  // ベジェの操作点
  const s = Math.round(wave(f, 48));
  line(3 + s, 3, 9 + s, 3, "#8a86a8");
  [2, 9].forEach(x => { rect(x + s, 2, 2, 2, "#ff6a9a"); px(x + s, 2, "#ffd0e0"); });
  rect(5 + s, 2, 2, 3, "#ffffff");
  rect(2, 19, 2, 2, "#ffffff"); rect(19, 19, 2, 2, "#ffffff");
  if (glint > 3 && glint < 9) spark(9, 16, 1, "#f5a800", "#fff6b0");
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
return web_font_ligature_blend_8bit;
},
function(){
const animal_hummingbird_moth_8bit = (() => {
  // オオスカシバ　12fps・48コマ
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
  const y = Math.round(wave(f, 24));
  const phase = [0, 1, 2, 1][f % 4];
  const wingPal = { w: "#e4f8ff", v: "#5870b0", e: "#9cd4f8" };
  // 透き通る羽（高速で上・横・下）
  if (phase === 0) {
    art(10, 2 + y, [
      "......vvvv.",
      "....vvwwwev",
      "...vwwwvwev",
      "..vwwwvwwv.",
      ".vwwvvwwv..",
      ".vwvwwvv...",
      "vwvvvv.....",
      "vvv........"
    ], wingPal);
  } else if (phase === 1) {
    art(11, 5 + y, [
      "....vvvvvv",
      "..vvwwwwev",
      "vvwwwvvwev",
      "vwvvvwwvv.",
      "vvvwwvvv..",
      "..vvvv...."
    ], wingPal);
  } else {
    art(11, 9 + y, [
      "vvvvv.....",
      "wwwwwvvv..",
      "vvvwwwwev.",
      "..vvvwwev.",
      "....vvvv.."
    ], wingPal);
  }
  // 尾の房
  art(15, 12 + y, ["bB...", "bbBBd", "bbbbB", "bbBd.", "bd.d."], { b: "#a0602c", B: "#d08c44", d: "#6a3820" });
  // 胴
  ell(12, 13 + y, 4.4, 3.2, "#8cc830");
  ell(12, 12 + y, 3.4, 1.6, "#c4ee5a");
  rect(10, 15 + y, 5, 2, "#fff0c0");
  rect(14, 12 + y, 1, 4, "#5a8c20");
  // 頭
  ell(7, 11 + y, 3, 3, "#8cc830");
  rect(6, 8 + y, 3, 1, "#c4ee5a");
  rect(5, 10 + y, 2, 2, "#3a1830"); px(5, 10 + y, "#ffffff");
  px(8, 13 + y, "#ff8fa8");
  // 触角と巻いた口吻
  line(7, 7 + y, 4, 4 + y, "#a0602c"); rect(2, 3 + y, 2, 2, "#d08c44");
  [[5, 14], [4, 15], [3, 16], [2, 17], [2, 18], [3, 19], [4, 19], [5, 18]].forEach(([qx, qy]) => px(qx, qy + y, "#e8a040"));
  if (phase === 1) { dot(21, 3 + y, "#6a9ad0"); dot(20, 2 + y, "#6a9ad0"); }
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
return animal_hummingbird_moth_8bit;
}
]);
