window.pixelBatch("6331-8bit",[
function(){
const matcha_warabi_cup_8bit = (() => {
  // 黒蜜がけ抹茶わらび餅　12fps・36コマ
  const S = 24, N = 36;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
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
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, r, c, core) {
    for (let i = 1; i <= r; i++) { dot(x - i, y, c); dot(x + i, y, c); dot(x, y - i, c); dot(x, y + i, c); }
    dot(x, y, core || c);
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
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const j = Math.round(Math.sin(f * Math.PI / 9));
    const sq = f % 18 >= 12 && f % 18 < 15 ? 1 : 0;
    const pal = { K: K, s: "#5a2410", S: "#a8521c", h: "#ffe0a0", y: "#e8c45a", L: "#a6e05a", g: "#5ea832", G: "#2e6e2a" };
    line(16, 9, 19, 3, "#e0a85c");
    line(17, 9, 20, 3, "#9a5e28");
    art(4, 8 + sq, [
      ".KKKKKK",
      "KsssySK",
      "KsLgssK",
      "KLLgsgK",
      "KLgggGK",
      "KgggGGK"
    ], pal);
    art(13, 8 - sq + 1, [
      "KKKKKK.",
      "KsyssSK",
      "KSsLgsK",
      "KsLLggK",
      "KLgggGK",
      "KgggGGK"
    ], pal);
    art(7 + j, 4 + sq, [
      ".KKKKKKKK.",
      "KsshhsysSK",
      "KshssysssK",
      "KsLgssLgSK",
      "KLLLsgLLGK",
      "KLLgsgggGK",
      "KLgggggGGK",
      "KggggGGGGK"
    ], pal);
    art(3, 13, [
      "WWWWWWWWWWWWWWWWCC",
      "BBBBBBBBBBBBBBBBbb",
      "WWbWWbWWbWWbWWbCCC",
      ".WWWWWWWWWWWWCCCC.",
      "..WWWWWWWWWWCCCC..",
      "....CCCCCCCCCC....",
      ".....CCCCCCCC....."
    ], { W: "#f8eedc", C: "#c2a888", B: "#3b6fc4", b: "#27498c" });
    if (f % 18 < 7) spark(8 + j, 5 + sq, 1, "#ffe0a0", "#ffffff");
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
return matcha_warabi_cup_8bit;
},
function(){
const arched_cat_stretch_8bit = (() => {
  // 背中を伸ばす猫のシルエット体　12fps・48コマ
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
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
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
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const a = 0.5 - 0.5 * Math.cos(f * Math.PI / 24);
    const body = "#5d5a92", hi = "#9b98d4", lo = "#413d6c";
    // しなやかに反る背中
    let peak = 20;
    for (let x = 6; x <= 19; x++) {
      const s = Math.sin(Math.PI * (x - 6) / 13);
      const top = Math.round(13 - s * (2.4 + a * 3.8));
      const bot = Math.round(16.4 - s * (0.8 + a * 2.6));
      rect(x, top, 1, bot - top + 1, body);
      px(x, top, hi);
      px(x, bot, lo);
      if (top < peak) peak = top;
    }
    // 脚
    rect(9, 15, 2, 4, lo);
    rect(16, 15, 2, 4, lo);
    rect(6, 15, 2, 4, body);
    rect(18, 14, 2, 5, body);
    rect(5, 19, 3, 1, "#f1ecff"); rect(9, 19, 2, 1, "#d2ccf0");
    rect(16, 19, 2, 1, "#d2ccf0"); rect(18, 19, 3, 1, "#f1ecff");
    // 尾
    const t = Math.round(a);
    line(19, 13, 20, 10, body);
    line(20, 10, 20, 7 - t, body);
    px(19, 6 - t, hi); px(20, 7 - t, hi);
    // 頭
    art(3, 9, [
      "h.....h",
      "aK...Ka",
      "aaKKKaa",
      "haaaaaa",
      "aaaaaaa",
      "aaaaaaa",
      "aaaaaaa",
      ".aaaaa."
    ], { a: body, h: hi, K: K });
    px(4, 10, "#ff94ac"); px(8, 10, "#ff94ac");
    if (f >= 36 && f <= 38) { rect(4, 13, 2, 1, K); rect(7, 13, 2, 1, K); }
    else { px(4, 13, "#ffe23c"); px(5, 13, "#ffe23c"); px(7, 13, "#ffe23c"); px(8, 13, "#ffe23c"); }
    px(6, 15, "#ff94ac");
    // 背中の上に弾む伸縮線
    if (a > 0.35) {
      const y = peak - 2 - (f % 8 < 4 ? 1 : 0);
      const c = "#e8283c";
      dot(13, y, c); dot(13, y - 1, c);
      dot(10, y + 1, c); dot(9, y, c);
      dot(16, y + 1, c); dot(17, y, c);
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
return arched_cat_stretch_8bit;
},
function(){
const sterile_forceps_jar_8bit = (() => {
  // ピンセット立ての滅菌瓶　12fps・48コマ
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
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, r, c, core) {
    for (let i = 1; i <= r; i++) { dot(x - i, y, c); dot(x + i, y, c); dot(x, y - i, c); dot(x, y + i, c); }
    dot(x, y, core || c);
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
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    // ガラス瓶と消毒液
    rect(5, 11, 14, 9, "#e8f8ff");
    for (let x = 5; x <= 18; x++) {
      const top = 14 + Math.round(Math.sin(x * 0.6 - f * Math.PI / 12) * 0.6);
      rect(x, top, 1, 20 - top, "#8ce4ec");
      px(x, top, "#ffffff");
    }
    rect(4, 10, 16, 1, "#b8e4f8");
    rect(4, 11, 1, 9, "#c8ecff");
    rect(19, 11, 1, 9, "#5fa4d0");
    rect(5, 20, 14, 1, "#5fa4d0");
    // 輪の持ち手が付いた鉗子2本
    const tool = (x, y) => {
      const steel = "#8494bc", shine = "#dce6ff", edge = "#46547c";
      for (const ox of [x, x + 4]) {
        art(ox, y, [".hh.", "h..s", "h..s", ".ss."], { h: shine, s: steel });
      }
      line(x + 2, y + 4, x + 5, y + 6, steel);
      line(x + 5, y + 4, x + 2, y + 6, shine);
      px(x + 3, y + 5, "#f2b830"); px(x + 4, y + 5, "#f2b830");
      line(x + 2, y + 7, x + 3, 18, edge);
      line(x + 5, y + 7, x + 4, 18, steel);
    };
    tool(3, 3);
    tool(13, 3);
    rect(6, 12, 1, 6, "#ffffff");
    const k = f % 24;
    if (k < 8) spark(11, 5, k < 2 || k > 5 ? 1 : 2, "#2c9ce8", "#ffffff");
    if (k >= 6 && k < 22) dot(11 + (f < 24 ? 0 : 5), 18 - Math.floor((k - 6) / 5), "#ffffff");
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
return sterile_forceps_jar_8bit;
},
function(){
const electric_milk_frother_8bit = (() => {
  // 卓上の電動ミルク泡立て器　12fps・24コマ
  const S = 24, N = 24;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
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
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const v = f % 4 < 2 ? 0 : 1;
    art(9, 3, [
      ".SSSS.",
      "SwSSsd",
      "SwSSsd",
      "SwbBsd",
      "SwbBsd",
      "SwSSsd",
      "SwSSsd",
      "SwSSsd",
      ".sssd.",
      "..Sd..",
      "..Sd..",
      "..Sd..",
      "..Sd.."
    ], { S: "#bccbe8", w: "#ffffff", s: "#8294bc", d: "#56668e", b: f % 8 < 4 ? "#4de0ff" : "#1c8ce8", B: "#1466b8" });
    // 高速回転する渦巻き先端
    art(8, 16, [
      ".SSSSSS.",
      "S......S",
      "S......S",
      ".dddddd."
    ], { S: "#dce6fa", d: "#7486b0" });
    for (let i = 0; i < 6; i++) {
      const x = 9 + i;
      const on = (i + f) % 3;
      px(x, 17, on === 0 ? "#ffffff" : on === 1 ? "#8294bc" : "#56668e");
      px(x, 18, on === 1 ? "#ffffff" : on === 2 ? "#8294bc" : "#56668e");
    }
    px(11 + v, 16, "#ffffff");
    // 舞う泡
    const bubble = (x, y, big) => {
      const c = "#ffffff", e = "#3c9ce0";
      if (big) {
        dot(x, y, c); dot(x + 1, y, c); dot(x, y + 1, c); dot(x + 1, y + 1, "#d4defa");
        [[0, -1], [1, -1], [-1, 0], [-1, 1], [2, 0], [2, 1], [0, 2], [1, 2]].forEach(([a, b]) => dot(x + a, y + b, e));
      } else {
        dot(x, y, c);
        dot(x - 1, y, e); dot(x + 1, y, e); dot(x, y - 1, e); dot(x, y + 1, e);
      }
    };
    for (let i = 0; i < 4; i++) {
      const u = (f + i * 6) % 24;
      const side = i % 2 ? 1 : -1;
      const x = 11.5 + side * (5 + u / 8 + (i > 1 ? 1 : 0)) + (side > 0 ? -0.5 : -0.5);
      const y = 18 - u / 3 - (i > 1 ? 2 : 0);
      bubble(Math.round(x), Math.round(y), u > 5 && u < 17 && i < 2);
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
return electric_milk_frother_8bit;
},
function(){
const wooden_jacobs_ladder_8bit = (() => {
  // ぱたぱた返る板からくり　12fps・48コマ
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
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const half = f < 24 ? 0 : 1;
    const t = f % 24;
    for (let i = 0; i < 4; i++) {
      const u = t - i * 5;
      const turning = u >= 0 && u < 6;
      const flipped = (u >= 3 ? 1 : 0) ^ half;
      const h = turning ? (u === 2 || u === 3 ? 1 : 3) : 3;
      const off = turning ? (i % 2 ? -1 : 1) * [1, 2, 2, 2, 1, 1][u] : 0;
      const x = 5 + off, y = 3 + i * 5 + (h === 1 ? 1 : 0);
      const main = flipped ? "#b5662e" : "#f0bc6c";
      const hi = flipped ? "#d98c48" : "#ffe2a4";
      const lo = flipped ? "#7a3c20" : "#c08440";
      rect(x, y, 14, h, main);
      if (h > 1) { rect(x, y, 14, 1, hi); rect(x, y + h - 1, 14, 1, lo); }
      // 赤いリボン
      const xs = (i + flipped) % 2 ? [6] : [2, 10];
      for (const r of xs) rect(x + r, y, 2, h, "#e62e44");
      if (i < 3) {
        const link = i % 2 ? [6] : [2, 10];
        for (const r of link) rect(5 + r, 6 + i * 5, 2, 2, "#b4142e");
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
return wooden_jacobs_ladder_8bit;
},
function(){
const brass_wax_seal_stamp_8bit = (() => {
  // 月紋章の真鍮シーリング印　12fps・48コマ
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
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, r, c, core) {
    for (let i = 1; i <= r; i++) { dot(x - i, y, c); dot(x + i, y, c); dot(x, y - i, c); dot(x, y + i, c); }
    dot(x, y, core || c);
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
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const s = Math.sin(f * Math.PI / 24);
    const hi = Math.round(s * 1.6), lo = Math.round(s * 0.7);
    const pal = { w: "#8c3c20", H: "#e89458", d: "#52200e", Y: "#ffe05a", y: "#d89418", o: "#94580c" };
    // 濃い木の握り
    art(9 + hi, 3, [
      "..ww..",
      ".HHwd.",
      "wHwwdd",
      "wHwwdd",
      ".wwdd."
    ], pal);
    art(9 + lo, 8, [
      ".Hwd..",
      ".Hwd..",
      "YYYYyo"
    ], pal);
    // こちらに傾いた丸い印面
    art(6, 11, [
      "...YYYYYY...",
      ".YYBBBBBByy.",
      ".YBBBBBBBBy.",
      "YBBBBBBBBBBy",
      "YBBBBBBBBBBy",
      "YBBBBBBBBBBo",
      ".yBBBBBBBBo.",
      ".yyBBBBBBoo.",
      "...oooooo..."
    ], { Y: "#fff09a", B: "#6a340c", y: "#f2b62c", o: "#c08010" });
    const lit = f >= 6 && f < 18;
    art(9 + lo, 12, [
      "..mmm.",
      ".mm...",
      "mmm...",
      "mmm...",
      "mmmm.m",
      ".mmmm.",
      "..mm.."
    ], { m: lit ? "#ffffff" : "#ffd848" });
    if (lit) spark(15 + lo, 14, f >= 9 && f < 15 ? 2 : 1, "#fff6b0", "#ffffff");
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
return brass_wax_seal_stamp_8bit;
},
function(){
const rattan_magazine_basket_8bit = (() => {
  // 籐編みの持ち手付き籠棚　12fps・48コマ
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
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, r, c, core) {
    for (let i = 1; i <= r; i++) { dot(x - i, y, c); dot(x + i, y, c); dot(x, y - i, c); dot(x, y + i, c); }
    dot(x, y, core || c);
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
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const s = Math.round(Math.sin(f * Math.PI / 24));
    // 弓なりの持ち手
    const hc = "#d9903c", hh = "#ffd384";
    [[4, 12], [4, 11], [4, 10], [4, 9], [4, 8], [5, 7], [5, 6], [6, 5], [7, 4], [8, 4], [9, 3], [10, 3], [11, 3], [12, 3]].forEach(([x, y]) => {
      px(x, y, hh); px(23 - x, y, hc);
    });
    // 中の雑誌
    const book = (x, y, w, c, l) => {
      rect(x, y, w, 14 - y, c);
      rect(x, y, 1, 14 - y, K);
      rect(x + 1, y + 1, w - 1, 1, l);
    };
    book(6, 7 + (s > 0 ? 1 : 0), 4, "#e8465a", "#ffd0d4");
    book(10, 6 - (s > 0 ? 1 : 0), 4, "#2f8ee0", "#c4ecff");
    book(14, 8 + (s < 0 ? -1 : 0), 4, "#3cb464", "#d8ffd0");
    // 飴色の編み籠
    rect(3, 12, 18, 2, "#ffc868");
    for (let x = 3; x <= 20; x++) if (x % 3 === 0) px(x, 13, "#a85e1c");
    for (let y = 14; y <= 20; y++) {
      const cut = y >= 20 ? 2 : y >= 18 ? 1 : 0;
      for (let x = 4 + cut; x <= 19 - cut; x++) {
        const w = (Math.floor((x + (y % 4 < 2 ? 0 : 2)) / 2) % 2) === 0;
        px(x, y, y === 20 ? "#8a4a16" : w ? (x < 14 ? "#f0a844" : "#cc8028") : (y % 2 ? "#a85e1c" : "#c4782a"));
      }
    }
    const k = f % 24;
    if (k < 14) { px(4 + k, 12, "#ffffff"); px(5 + k, 12, "#fff0b0"); }
    if (f >= 30 && f < 38) spark(12, 9, 1, "#ffffff");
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
return rattan_magazine_basket_8bit;
},
function(){
const tuning_fork_resonance_8bit = (() => {
  // 共鳴箱付き音叉の実験　12fps・36コマ
  const S = 24, N = 36;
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
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const v = f % 4 < 2 ? 0 : 1;
    // 音叉
    const c = "#c4d4f4", h = "#ffffff", d = "#66789f";
    rect(9 - v, 3, 1, 4, h); rect(10 - v, 3, 1, 4, c);
    rect(9, 7, 1, 3, h); rect(10, 7, 1, 3, c);
    rect(13 + v, 3, 1, 4, c); rect(14 + v, 3, 1, 4, d);
    rect(13, 7, 1, 3, c); rect(14, 7, 1, 3, d);
    rect(10, 10, 4, 2, c); px(13, 10, d); px(13, 11, d); px(10, 10, h);
    rect(11, 12, 2, 2, d); px(11, 12, c);
    // 木の共鳴箱
    rect(4, 14, 16, 1, "#ffcf80");
    rect(4, 15, 16, 5, "#c87830");
    rect(4, 19, 16, 1, "#8a4418");
    rect(17, 15, 3, 5, "#94501c");
    rect(5, 16, 5, 3, "#35141a");
    px(5, 16, "#6a3018");
    rect(11, 17, 5, 1, "#a85c20");
    rect(10, 13, 4, 1, "#8c9cc4");
    // 広がる水色の音波
    for (let k = 0; k < 2; k++) {
      const u = (f + k * 9) % 18;
      const r = Math.floor(u / 6);
      const col = r === 2 ? "#6cc8f0" : "#1496e0";
      const lx = 7 - r * 2, rx = 16 + r * 2;
      for (let j = -1 - r; j <= 1 + r; j++) {
        const bend = Math.abs(j) === 1 + r ? 1 : 0;
        dot(lx + bend, 6 + j, col);
        dot(rx - bend, 6 + j, col);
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
return tuning_fork_resonance_8bit;
},
function(){
const field_cassette_deck_8bit = (() => {
  // 肩掛けの小型録音機　12fps・36コマ
  const S = 24, N = 36;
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
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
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
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    // 肩ひも
    const br = "#b06a30", bh = "#e8a052";
    [[4, 9], [4, 8], [4, 7], [5, 6], [5, 5], [6, 4], [7, 4], [8, 3], [9, 3], [10, 3], [11, 3]].forEach(([x, y]) => {
      px(x, y, bh); px(23 - x, y, br);
    });
    rect(3, 9, 18, 2, "#e8eefc");
    rect(3, 11, 18, 2, "#a4b2d0");
    rect(3, 13, 18, 7, "#4a4c66");
    rect(3, 19, 18, 1, "#33324a");
    rect(3, 13, 1, 6, "#6c6e8e");
    // 操作ボタン
    rect(5, 8, 2, 1, "#ff4050"); rect(8, 8, 2, 1, "#8c9abc"); rect(11, 8, 2, 1, "#8c9abc");
    // 録音レベル計
    rect(14, 9, 6, 4, "#fff2c0");
    const n = Math.round(Math.sin(f * Math.PI / 6) * 1.5 + Math.sin(f * Math.PI / 18) * 0.8);
    line(16.5, 12, 16.5 + n, 9, "#e81c30");
    px(19, 9, "#e81c30");
    // 回るリール
    rect(4, 13, 13, 6, "#b8d8f0");
    rect(5, 14, 11, 4, "#2a2440");
    const phase = Math.floor(f / 3) % 4;
    for (const x of [5, 12]) {
      art(x, 14, [".ww.", "wwww", "wwww", ".ww."], { w: "#ffffff" });
      const sp = [[[1, 0], [2, 3]], [[3, 1], [0, 2]], [[2, 0], [1, 3]], [[3, 2], [0, 1]]][phase];
      for (const [a, b] of sp) px(x + a, 14 + b, "#e8862c");
      rect(x + 1, 15, 2, 2, "#2a2440");
    }
    px(18, 14, f % 12 < 8 ? "#ff3048" : "#8a1c30");
    px(18, 16, "#1a1630"); px(19, 17, "#1a1630"); px(18, 18, "#1a1630");
    px(10, 11, "#66739a"); px(5, 11, "#66739a"); px(7, 11, "#66739a");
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
return field_cassette_deck_8bit;
},
function(){
const retro_milk_box_8bit = (() => {
  // 軒先の木製牛乳受け箱　12fps・48コマ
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
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, r, c, core) {
    for (let i = 1; i <= r; i++) { dot(x - i, y, c); dot(x + i, y, c); dot(x, y - i, c); dot(x, y + i, c); }
    dot(x, y, core || c);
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
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const o = f < 10 ? 0 : f < 18 ? (f - 10) / 8 : f < 34 ? 1 : f < 42 ? 1 - (f - 34) / 8 : 0;
    // 屋根
    art(3, 3, [
      "........RR........",
      "......RRrrRR......",
      "....RRrrrrrrRR....",
      "..RRrrrrrrrrrrRR..",
      "RRrrrrrrrrrrrrrrRR",
      "dddddddddddddddddd"
    ], { R: "#f0a452", r: "#c46a2c", d: "#7a3a1c" });
    rect(5, 9, 14, 11, "#c87c38");
    rect(5, 9, 1, 11, "#eaa254"); rect(18, 9, 1, 11, "#8a4a1e");
    rect(5, 19, 14, 1, "#8a4a1e");
    rect(6, 10, 12, 9, "#4a2418");
    // 中の牛乳びん
    art(11, 10, [
      ".rrr..",
      ".WWc..",
      ".WWc..",
      "WWWWc.",
      "WWWWc.",
      "BBBBb.",
      "WWWWc.",
      "WWWWc.",
      ".cccc."
    ], { r: "#e8384c", W: "#ffffff", c: "#b4c8ee", B: "#2c84e0", b: "#1a58a8" });
    // 左開きの白い扉
    const w = 12 - Math.round(o * 8);
    rect(6, 10, w, 9, "#fbf6ea");
    rect(6 + w - 1, 10, 1, 9, "#c4b8a8");
    rect(6, 10, 1, 9, "#dcd2c2");
    if (w >= 9) {
      art(6 + Math.floor(w / 2) - 3, 11, [
        ".bbbb.",
        "..BB..",
        "..BB..",
        ".BwBb.",
        ".BwBb.",
        ".BBBb.",
        ".bbbb."
      ], { B: "#2c84e0", b: "#1a58a8", w: "#a8e0ff" });
    } else if (w >= 4) {
      rect(7, 13, w - 3, 4, "#2c84e0");
    }
    if (w > 4) px(6 + w - 2, 15, "#e8a020");
    if (o === 1 && f < 28) spark(17, 12, f < 22 || f > 25 ? 1 : 2, "#ffe45c", "#ffffff");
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
return retro_milk_box_8bit;
}
]);
