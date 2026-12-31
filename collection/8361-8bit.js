window.pixelBatch("8361-8bit",[
function(){
const char_orchid_greenhouse_8bit = (() => {
  // 温室の蘭を世話する植物番人　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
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
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }
  function wave(f, cycles, phase = 0) {
    return Math.sin(f / N * Math.PI * 2 * cycles + phase);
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
    const sway = Math.round(wave(f, 2) * 0.7);
    // 番人
    art(3, 3, [
      "...hhhh...",
      "..hhhhhh..",
      "..ggggggg.",
      "hhhhhhhhhh",
      "..nssssss.",
      "..nsKssKs.",
      "..npssssp.",
      "...ssmms..",
      "..wGGGGw..",
      ".wwGaaGww.",
      ".sGaaaaGss",
      "..GaaaaG..",
      "..GaaaaG..",
      "..GGGGGG..",
      "..bb..bb..",
      "..bb..bb..",
      ".bbb..bbb."
    ], { h: "#f7cc55", g: "#3a9a48", n: "#8a4a28", s: "#ffd0a8", K: "#251728", p: "#ff9aa0", m: "#c84a50", w: "#e8f0d8", G: "#2f8a44", a: "#6ccc60", b: "#7a4424" });
    // 真鍮の霧吹き
    rect(12, 12, 2, 4, "#e8a828");
    rect(12, 12, 1, 4, "#ffe070");
    rect(12, 10, 2, 2, "#b87818");
    px(14, 10, "#e8a828");
    // 鉢と蘭
    rect(15, 17, 6, 1, "#f09050");
    rect(16, 18, 4, 3, "#c8602c");
    line(17, 16, 18, 8, "#3c9a3c");
    px(15, 16, "#58c050"); px(16, 15, "#58c050"); px(19, 16, "#58c050");
    for (const [x, y] of [[17, 5], [18, 12], [19, 8]]) {
      const bx = x + (y < 10 ? sway : 0);
      rect(bx - 1, y, 3, 1, "#c060f0");
      rect(bx, y - 1, 1, 3, "#d890ff");
      px(bx, y, "#fff06a");
    }
    for (let i = 0; i < 6; i++) {
      const p = (f + i * 4) % 24;
      if (p > 17) continue;
      dot(14 + Math.floor(p / 7), 9 - Math.floor(p / 4) + (i % 3 - 1) * Math.ceil(p / 8), i % 2 ? "#ffffff" : "#9cd8ff");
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
return char_orchid_greenhouse_8bit;
},
function(){
const sailing_winch_crank_8bit = (() => {
  // ヨットの銀の競技ウインチ　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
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
    // 青い甲板
    rect(3, 18, 18, 2, "#2a7ae0");
    rect(3, 20, 18, 1, "#1a4a98");
    // 銀の円筒
    const col = ["#4c5a7a", "#8898b8", "#f4f8ff", "#dce6f4", "#b8c6de", "#98a8c4", "#70809e", "#4c5a7a"];
    for (let i = 0; i < 8; i++) rect(8 + i, 9, 1, 9, col[i]);
    rect(6, 16, 12, 2, "#98a8c4");
    rect(6, 16, 3, 1, "#f4f8ff");
    rect(7, 8, 10, 2, "#dce4f2");
    rect(9, 7, 6, 1, "#f4f8ff");
    // 二巻きの太ロープ
    for (const y of [10, 13]) {
      for (let x = 7; x <= 16; x++) {
        const tw = (x - Math.floor(f / 3) + 64) % 3 === 0;
        px(x, y, tw ? "#d8a458" : "#fff2c8");
        px(x, y + 1, tw ? "#fff2c8" : "#e8c07c");
      }
      rect(7, y + 2, 10, 1, "#3a3450");
    }
    line(7, 13, 3, 10, "#fff2c8");
    line(7, 14, 3, 11, "#d8a458");
    line(16, 13, 20, 16, "#fff2c8");
    line(16, 14, 20, 17, "#d8a458");
    // 回るハンドル
    const a = f / N * Math.PI * 4;
    const hx = Math.round(11.5 + Math.cos(a) * 6.5), hy = Math.round(6 + Math.sin(a) * 1.6);
    line(11, 6, hx, hy, "#c2cde0");
    line(12, 7, hx, hy + 1, "#7a88a8");
    rect(hx - 1, hy - 3, 2, 3, "#f04048");
    px(hx - 1, hy - 3, "#ff9a90");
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
return sailing_winch_crank_8bit;
},
function(){
const peruvian_chullo_hat_8bit = (() => {
  // アンデスの耳紐つき編み帽　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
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
  function wave(f, cycles, phase = 0) {
    return Math.sin(f / N * Math.PI * 2 * cycles + phase);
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
    const s = Math.round(wave(f, 2));
    // ポンポン
    oval(11.5 + s, 3.8, 2.3, 1.9, "#ffcc22");
    px(10 + s, 3, "#fff08a"); px(13 + s, 5, "#e88a10");
    // 帽子本体
    const half = { 6: 4, 7: 5, 8: 6, 9: 7, 10: 7, 11: 8, 12: 8, 13: 8, 14: 8 };
    const band = { 6: "#e8303a", 7: "#e8303a", 8: "#ffcc22", 9: "#b8202c", 10: "#b8202c", 11: "#b8202c", 12: "#229a50", 13: "#ffcc22", 14: "#e8303a" };
    for (const key in half) rect(12 - half[key], Number(key), half[key] * 2, 1, band[key]);
    for (let x = 6; x < 18; x += 2) px(x, 8, "#2a58c0");
    for (const x of [5, 10, 15]) art(x, 9, ["w..", "www", "w.w"], { w: "#ffffff" });
    for (let x = 4; x < 20; x++) if (x % 2) px(x, 12, "#ffcc22");
    for (let x = 4; x < 20; x++) if (x % 3 === 0) px(x, 13, "#2a58c0");
    // 耳当てと房
    for (const side of [0, 1]) {
      const x = side ? 15 : 4;
      rect(x, 15, 5, 1, "#229a50");
      rect(x + 1, 16, 3, 1, "#ffcc22");
      px(x + 2, 17, "#e8303a");
      const dx = Math.round(wave(f, 2, side * 1.6 - 0.8));
      px(x + 2 + dx, 18, "#e8303a");
      const c = side ? "#f04898" : "#38b858";
      rect(x + 1 + dx, 19, 3, 2, c);
      px(x + 1 + dx, 19, "#ffffff");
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
return peruvian_chullo_hat_8bit;
},
function(){
const french_diabolo_menthe_8bit = (() => {
  // 翡翠色のミント炭酸グラス　12fps・48コマ
  const S = 24, N = 48;
  const K = "#14304a";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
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
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }
  function wave(f, cycles, phase = 0) {
    return Math.sin(f / N * Math.PI * 2 * cycles + phase);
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
    // グラス
    rect(6, 5, 11, 15, "#dff6ff");
    rect(7, 20, 9, 1, "#a8c8e0");
    rect(7, 8, 9, 11, "#10c880");
    rect(7, 8, 9, 1, "#9cffd8");
    rect(13, 9, 3, 10, "#089c68");
    rect(8, 10, 1, 8, "#70f0b8");
    // 氷
    for (const [x, y, ph] of [[9, 9, 0], [12, 12, 2]]) {
      const dy = Math.round(wave(f, 2, ph) * 0.6);
      rect(x, y + dy, 3, 3, "#b8fce4");
      px(x, y + dy, "#ffffff"); px(x + 2, y + dy + 2, "#48d8a8");
    }
    // ストロー
    line(12, 16, 17, 2, "#ffffff");
    line(13, 16, 18, 2, "#d0d4e8");
    // ミントの葉
    art(4, 3, ["gg..", "gGgg", ".ggG"], { g: "#2fae48", G: "#8ae860" });
    // 立ち昇る気泡
    const bub = [[8, 0], [10, 5], [14, 10], [11, 2], [15, 7], [9, 12]];
    bub.forEach(([x, o], i) => {
      const y = 18 - ((Math.floor(f / 2) + o * 2 + i) % 12) * 0.83;
      px(x, y, "#ffffff");
      if (i % 2) px(x, y + 1, "#8affd0");
    });
    for (let i = 0; i < 2; i++) {
      const p = (f + i * 12) % 24;
      if (p < 10) dot(8 + i * 3, 4 - Math.floor(p / 4), "#6ae8b8");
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
return french_diabolo_menthe_8bit;
},
function(){
const wooden_castanet_frog_8bit = (() => {
  // 指で挟むと口が鳴る木製カエル　12fps・48コマ
  const S = 24, N = 48;
  const K = "#123018";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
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
    const c = (f + 6) % 12;
    const o = c < 3 ? 0 : c < 5 ? 1 : c < 9 ? 3 : c < 11 ? 2 : 0;
    const G = "#58c830", H = "#a8f060", D = "#2e8a24";
    const top = 7 - o;
    // 上顎と目
    oval(7.5, top, 2.8, 2.8, G);
    oval(15.5, top, 2.8, 2.8, G);
    oval(11.5, top + 3, 8.4, 3.2, G);
    rect(3, top + 5, 18, 1, D);
    for (const ex of [6, 14]) {
      rect(ex, top - 1, 3, 3, "#ffffff");
      rect(ex + 1, top, 2, 2, "#251728");
      px(ex + 1, top, "#ffffff");
    }
    rect(8, top + 1, 4, 1, H);
    px(10, top + 3, D); px(13, top + 3, D);
    rect(5, top + 3, 2, 1, "#ff8a90"); rect(17, top + 3, 2, 1, "#ff8a90");
    // 赤い口の中
    const bot = 13 + Math.floor(o / 2);
    if (bot > top + 6) {
      rect(4, top + 6, 16, bot - top - 6, "#c82038");
      rect(9, bot - 1, 6, 1, "#ff7088");
    }
    // 下顎
    for (let i = 0; i < 6; i++) {
      const w = [18, 18, 16, 14, 12, 8][i];
      rect(12 - w / 2, bot + i, w, 1, i === 0 ? H : i > 3 ? D : G);
    }
    rect(8, bot + 2, 8, 2, "#e8f47a");
    // 音の線
    if (c < 3) {
      for (const [x, y] of [[2, 6], [3, 7], [2, 11], [3, 11]]) { dot(x, y, "#f8a818"); dot(23 - x, y, "#f8a818"); }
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
return wooden_castanet_frog_8bit;
},
function(){
const silver_filigree_butterfly_8bit = (() => {
  // 銀線細工の蝶飾り　12fps・48コマ
  const S = 24, N = 48;
  const K = "#232c48";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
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
    const t = f % 24 >= 8 && f % 24 < 16 ? 1 : 0;
    const wing = [
      ".ss......",
      "sWWss....",
      "sW.WWs...",
      "sW..sWWs.",
      "sW.W..WWs",
      ".sW.WW.Ws",
      "..sWWWWWs",
      "....sssss",
      "...sWWWWs",
      "..sW..sWs",
      "..sW.W.Ws",
      "..sW..Ws.",
      "...sWWs..",
      "....ss..."
    ];
    wing.forEach((row, j) => {
      const shift = j < 7 ? t : 0;
      const first = row.search(/[sW]/), last = row.length - 1 - row.split("").reverse().join("").search(/[sW]/);
      for (let i = first; i <= last; i++) {
        const c = row[i] === "s" ? "#8c9ac0" : row[i] === "W" ? "#f4f8ff" : "#34406c";
        px(3 + i + shift, 4 + j, c);
        px(20 - i - shift, 4 + j, c);
      }
    });
    // 胴と触角
    rect(11, 7, 2, 12, "#b8c6e4");
    rect(11, 7, 1, 12, "#f4f8ff");
    px(10, 5, "#d0daf0"); px(9, 4, "#f4f8ff"); px(13, 5, "#d0daf0"); px(14, 4, "#f4f8ff");
    rect(10, 9, 4, 4, "#1858e0");
    rect(10, 9, 2, 2, "#58b8ff");
    px(10, 9, "#ffffff");
    const k = f % 48;
    if (k < 12) {
      const [x, y] = k < 6 ? [11, 10] : [6, 7];
      dot(x, y - 1, "#ffffff"); dot(x - 1, y, "#ffffff"); dot(x, y, "#ffffff"); dot(x + 1, y, "#ffffff"); dot(x, y + 1, "#ffffff");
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
return silver_filigree_butterfly_8bit;
},
function(){
const raw_terracotta_grog_bowl_8bit = (() => {
  // 橙のシャモット粒が盛られた鉢　12fps・48コマ
  const S = 24, N = 48;
  const K = "#3a1c18";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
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
    // こんもり盛った橙の粒
    const half = [1, 3, 4, 5, 6, 7, 7];
    half.forEach((w, j) => {
      for (let x = 12 - w; x < 12 + w; x++) {
        const y = 5 + j;
        const n = (x * 7 + y * 13 + x * y) % 7;
        const lit = x < 11;
        px(x, y, n === 0 ? "#ffb048" : n === 1 ? "#b83410" : lit ? "#f47020" : "#d85018");
      }
    });
    // 素焼きの鉢
    rect(3, 12, 18, 2, "#ffdcae");
    const bowl = [16, 16, 14, 12, 10];
    bowl.forEach((w, j) => {
      rect(12 - w / 2, 14 + j, w, 1, "#e8ae76");
      rect(12 - w / 2, 14 + j, 3, 1, "#f8cc98");
      rect(12 + w / 2 - 3, 14 + j, 3, 1, "#bc7c50");
    });
    rect(8, 19, 8, 2, "#a86844");
    // こぼれた粒
    px(4, 20, "#f47020"); px(19, 20, "#d85018"); px(17, 20, "#f47020");
    // ざらつきの輝き
    [[9, 8], [14, 9], [11, 6], [7, 10]].forEach(([x, y], i) => {
      const p = (f + i * 12) % 48;
      if (p >= 8) return;
      dot(x, y, "#ffffff");
      if (p > 1 && p < 6) { dot(x - 1, y, "#ffe070"); dot(x + 1, y, "#ffe070"); dot(x, y - 1, "#ffe070"); dot(x, y + 1, "#ffe070"); }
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
return raw_terracotta_grog_bowl_8bit;
},
function(){
const baroque_theorbo_lute_8bit = (() => {
  // 二重糸倉の長いバロック弦楽器　12fps・48コマ
  const S = 24, N = 48;
  const K = "#1e0e14";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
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
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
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
    // 長い黒檀の棹
    line(9, 14, 18, 5, "#4a2a34");
    line(10, 14, 19, 5, "#6e3e40");
    // 第一糸倉（中ほど）
    rect(14, 10, 3, 2, "#8a4a28");
    px(17, 11, "#ffe0a0"); px(16, 12, "#ffe0a0");
    px(13, 8, "#ffe0a0");
    // 第二糸倉（先端）
    rect(17, 3, 3, 3, "#8a4a28");
    px(16, 3, "#ffe0a0"); px(18, 6, "#ffe0a0"); px(20, 4, "#ffe0a0"); px(19, 3, "#c07838");
    // 縞の丸胴
    oval(8, 15, 5.3, 5.3, "#d8883c");
    for (let y = 9; y <= 20; y++) {
      for (let x = 2; x <= 13; x++) {
        if (g[y * S + x] !== "#d8883c") continue;
        const d = x + y - 23;
        px(x, y, d > 4 ? (d % 2 ? "#8a4218" : "#b86428") : (x + y) % 6 < 1 ? "#f0a850" : "#ffc86a");
      }
    }
    oval(8.5, 14.5, 1.6, 1.6, "#5a2c1c");
    px(9, 14, "#2a1210");
    line(5, 16, 7, 18, "#5a2c1c");
    // 震える弦
    const v = f % 4 < 2 ? 0 : 1;
    const pluck = f % 24 < 12;
    line(6, 17, 17, 6, "#fff6d8");
    if (pluck) for (let i = 2; i < 11; i += 2) px(6 + i + v, 17 - i + v, "#ffffff");
    const p = (f % 24) / 24;
    for (const [x, y, c] of [[4, 7, "#8a5ae8"], [17, 18, "#e85a9a"]]) {
      const yy = y - Math.round(p * 3);
      dot(x, yy, c); dot(x + 1, yy, c); dot(x + 1, yy - 1, c); dot(x + 1, yy - 2, c); dot(x + 2, yy - 2, c);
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
return baroque_theorbo_lute_8bit;
},
function(){
const medical_goniometer_ruler_8bit = (() => {
  // 関節の角度を測る透明角度計　12fps・48コマ
  const S = 24, N = 48;
  const K = "#163458";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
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
    const open = (1 - Math.cos(f / N * Math.PI * 2 + 1.9)) / 2;
    const ang = -(0.3 + open * 1.05);
    const cx = 8, cy = 15;
    // 固定腕
    rect(10, 14, 11, 4, "#74c4ec");
    rect(10, 14, 11, 1, "#e0f8ff");
    for (let x = 14; x < 20; x += 2) rect(x, 16, 1, 2, "#1c5a98");
    // 分度円盤
    oval(cx, cy, 5.2, 5.2, "#e8faff");
    oval(cx, cy, 3.2, 3.2, "#98d8f4");
    for (let i = 0; i < 12; i++) px(cx + Math.cos(i * Math.PI / 6) * 4.3, cy + Math.sin(i * Math.PI / 6) * 4.3, "#1c5a98");
    // 可動腕
    const ux = Math.cos(ang), uy = Math.sin(ang);
    const arm = (spread, c) => {
      for (let r = 1; r <= 12; r += 0.5) {
        for (let w = -spread; w <= spread; w += 0.4) px(cx + ux * r - uy * w, cy + uy * r + ux * w, c);
      }
    };
    arm(1.8, "#163458");
    arm(0.9, "#b4e8fc");
    for (let r = 5; r <= 11; r += 2) px(cx + ux * r, cy + uy * r, "#1c5a98");
    // 中央の留め具
    rect(cx - 1, cy - 1, 3, 3, "#f0a020");
    px(cx - 1, cy - 1, "#fff0a0");
    px(cx, cy, "#8a4a10");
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
return medical_goniometer_ruler_8bit;
},
function(){
const cobra_flared_hood_8bit = (() => {
  // 眼鏡模様が浮かぶコブラの首襟　12fps・48コマ
  const S = 24, N = 48;
  const K = "#2e1808";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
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
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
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
    const b = (1 - Math.cos(f / N * Math.PI * 4)) / 2;
    const e = Math.round(b * 2);
    const h = b > 0.65 ? 1 : 0;
    const G = "#d89420", H = "#ffd054", D = "#9c5c10";
    // 胴のとぐろ
    oval(11.5, 18.5, 7.5, 2, D);
    rect(7, 18, 10, 1, G);
    line(17, 19, 20, 17, D);
    // 首襟
    const half = [3, 5, 6, 7, 7, 7, 6, 5, 4, 3, 3];
    half.forEach((w, j) => {
      const ww = w + (j > 0 && j < 8 ? e : 0);
      rect(12 - ww, 7 + j, ww * 2, 1, G);
      px(12 - ww, 7 + j, H); px(11 + ww, 7 + j, D);
      for (let x = 13 - ww; x < 11 + ww; x += 1) if ((x + j * 2) % 5 === 0) px(x, 7 + j, D);
    });
    // 腹の縞
    for (let y = 15; y <= 17; y++) rect(10, y, 4, 1, y % 2 ? "#ffe8a0" : "#e8b850");
    // 眼鏡模様
    for (const x of [6, 14]) {
      art(x, 10, [".ww.", "wkkw", "wkkw", ".ww."], { w: "#ffffff", k: "#4a240c" });
    }
    px(10, 13, "#ffffff"); px(11, 14, "#ffffff"); px(12, 14, "#ffffff"); px(13, 13, "#ffffff");
    // 頭
    const y = 3 - h;
    rect(9, y, 6, 7, K);
    rect(8, y + 2, 8, 2, K);
    rect(10, y, 4, 1, H);
    rect(9, y + 1, 6, 3, H);
    rect(10, y + 4, 4, 1, H);
    rect(10, y + 5, 4, 1, "#ffe8a0");
    px(10, y + 2, "#251728"); px(13, y + 2, "#251728");
    px(10, y + 1, D); px(13, y + 1, D);
    rect(11, y + 4, 2, 1, D);
    if (f % 24 < 8) { dot(11, y + 6, "#ff3050"); dot(12, y + 6, "#ff3050"); dot(10, y + 7, "#ff3050"); dot(13, y + 7, "#ff3050"); }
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
return cobra_flared_hood_8bit;
}
]);
