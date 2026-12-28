window.pixelBatch("6301-8bit",[
function(){
const braided_side_tail_8bit = (() => {
  // 肩に垂れる横三つ編み　12fps・48コマ
  const S = 24, N = 48;
  const K = "#22152c";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  // 本体は内側2pxに収め、外周1pxを濃い輪郭にする
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  // 光や音符など輪郭を付けない要素
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function wave(t, p, ph = 0) {
    return Math.sin(t / p * Math.PI * 2 + ph);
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
    const sw = k => Math.round(wave(f, 24, -k * 0.55) * k * 0.3);
    const c = { b: "#c06c32", h: "#ffbc70", d: "#8a4224", k: "#44181c", R: "#f03440", r: "#a01834", w: "#ffd0c8" };
    art(6, 3, ["..bbbbb..", ".bhhhbbb.", "bhhbbbbbb", "bbbbdbbbb", "bbddbbbb."], c);
    const L = [".kkkk..", "khhbbk.", "khbbbbk", ".kbbddk", "..kkkk."];
    const R = ["..kkkk.", ".kbbhhk", "kbbbbhk", "kddbbk.", ".kkkk.."];
    art(5 + sw(1), 7, L, c);
    art(9 + sw(2), 9, R, c);
    art(6 + sw(3), 11, L, c);
    art(10 + sw(3), 13, R, c);
    art(8 + sw(4), 16, ["RR.rr.RR", "RwRRRRwR", "Rr.kk.rR"], c);
    art(10 + sw(5), 19, ["hbbbd.", "b.hb.d"], c);
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return braided_side_tail_8bit;
},
function(){
const reflex_pinwheel_8bit = (() => {
  // 神経検査の歯車ピン輪　12fps・48コマ
  const S = 24, N = 48;
  const K = "#22152c";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  // 本体は内側2pxに収め、外周1pxを濃い輪郭にする
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  // 光や音符など輪郭を付けない要素
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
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
    line(3, 19, 12, 10, "#8d9ab8"); line(4, 19, 13, 10, "#dfe8f6"); line(4, 20, 13, 11, "#66718f");
    rect(3, 18, 2, 2, "#5a6484");
    const a0 = f * Math.PI / 48;
    for (let i = 0; i < 8; i++) {
      const a = a0 + i * Math.PI / 4;
      line(15 + Math.cos(a) * 3, 8 + Math.sin(a) * 3, 15 + Math.cos(a) * 5.6, 8 + Math.sin(a) * 5.6, i % 2 ? "#aab8d4" : "#e6eefc");
    }
    ell(15, 8, 3.3, 3.3, "#aab8d4");
    ell(14.5, 7.5, 2.3, 2.3, "#eef4ff");
    rect(14, 7, 3, 3, "#59627f");
    px(15, 8, "#ffffff");
    const b = a0 * 2;
    px(15 + Math.cos(b) * 2.6, 8 + Math.sin(b) * 2.6, "#ffffff");
    const t = f % 24;
    if (t < 10) { dot(4 + t, 19 - t, "#ffffff"); dot(5 + t, 18 - t, "#ffffff"); }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return reflex_pinwheel_8bit;
},
function(){
const mini_rice_steamer_8bit = (() => {
  // 二段の電気蒸し器　12fps・48コマ
  const S = 24, N = 48;
  const K = "#22152c";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  // 本体は内側2pxに収め、外周1pxを濃い輪郭にする
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  // 光や音符など輪郭を付けない要素
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
    }
  }
  function wave(t, p, ph = 0) {
    return Math.sin(t / p * Math.PI * 2 + ph);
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
    rect(9, 4, 6, 2, "#8c9bb8"); rect(10, 4, 3, 1, "#e8f0fc");
    rect(7, 6, 10, 1, "#f4fbff"); rect(6, 7, 12, 2, "#cfeaf8"); rect(7, 7, 3, 1, "#ffffff");
    rect(5, 9, 14, 1, "#5f7fa8");
    rect(6, 10, 12, 3, "#b7def2");
    rect(8, 11, 3, 2, "#ffd34a"); rect(11, 12, 3, 1, "#ff9a3c"); rect(14, 11, 3, 2, "#ffd34a"); px(9, 11, "#fff3a8"); px(15, 11, "#fff3a8");
    rect(5, 13, 14, 1, "#5f7fa8");
    rect(6, 14, 12, 3, "#9fd0ea");
    ell(8.5, 15.5, 1.6, 1.5, "#3fae52"); ell(12, 16, 1.5, 1, "#f4fff0"); ell(15.5, 15.5, 1.6, 1.5, "#3fae52"); px(8, 15, "#8fe070"); px(15, 15, "#8fe070");
    rect(4, 10, 2, 2, "#8c9bb8"); rect(18, 10, 2, 2, "#8c9bb8"); rect(4, 14, 2, 2, "#8c9bb8"); rect(18, 14, 2, 2, "#8c9bb8");
    rect(5, 17, 14, 1, "#ffffff"); rect(5, 18, 14, 2, "#dfe4ee"); rect(16, 18, 3, 2, "#a7b0c6"); rect(6, 20, 3, 1, "#4a5066"); rect(15, 20, 3, 1, "#4a5066");
    rect(8, 18, 3, 2, "#596078"); px(9, 18, "#ffffff");
    const on = f % 24 < 18;
    rect(13, 18, 2, 2, on ? "#2fe05a" : "#17903a"); if (on) px(13, 18, "#d4ffd0");
    const d = Math.floor(f / 8) % 6;
    px(15, 7 + (d > 2 ? 1 : 0), "#ffffff"); px(7, 11 + d % 3, "#ffffff");
    for (let k = 0; k < 2; k++) {
      const p = (f + k * 12) % 24, y = 4 - Math.floor(p / 8), x = k ? 17 : 6;
      const dx = Math.round(wave(f, 24, k * 3));
      dot(x + dx, y + 1, "#8fa6c8"); dot(x + dx + (k ? 1 : -1), y, "#b9cbe6");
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
return mini_rice_steamer_8bit;
},
function(){
const wooden_marbles_run_8bit = (() => {
  // 木製ビー玉からくり坂　12fps・48コマ
  const S = 24, N = 48;
  const K = "#22152c";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  // 本体は内側2pxに収め、外周1pxを濃い輪郭にする
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  // 光や音符など輪郭を付けない要素
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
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
    const post = x => { rect(x, 4, 2, 16, "#a9622c"); rect(x, 4, 1, 16, "#d6914a"); rect(x, 3, 2, 1, "#f0bc74"); };
    post(3); post(19);
    rect(3, 20, 18, 2, "#7a4020"); rect(3, 20, 18, 1, "#b8713a");
    const rail = (x0, y0, x1, y1) => { line(x0, y0, x1, y1, "#f2b766"); line(x0, y0 + 1, x1, y1 + 1, "#8a4a22"); };
    rail(5, 6, 16, 8); rail(18, 11, 7, 13); rail(5, 16, 14, 18);
    const hit = f >= 40;
    rect(16, 15, 3, 1, "#ffe27a"); rect(15, 16, 4, 2, hit && f % 4 < 2 ? "#fff6b0" : "#f4b820"); rect(15, 18, 4, 1, "#b47410"); px(16, 16, "#ffffff"); px(16 + (hit && f % 4 < 2 ? 1 : 0), 19, "#7a4a10");
    const path = [[0, 5, 4], [14, 15, 6], [16, 18, 9], [30, 7, 11], [32, 5, 14], [40, 13, 16], [44, 9, 14], [48, 5, 4]];
    let i = 0; while (f >= path[i + 1][0]) i++;
    const [a, ax, ay] = path[i], [b, bx, by] = path[i + 1];
    const t = (f - a) / (b - a);
    const mx = Math.round(ax + (bx - ax) * t), my = Math.round(ay + (by - ay) * t);
    rect(mx, my - 1, 2, 4, "#1d1a4a"); rect(mx - 1, my, 4, 2, "#1d1a4a");
    rect(mx, my, 2, 2, "#2a7bf0"); px(mx, my, "#c8ecff");
    if (hit && f < 46) { dot(14, 14, "#f08a00"); dot(13, 13, "#ffb400"); dot(17, 13, "#f08a00"); dot(17, 12, "#ffb400"); dot(13, 17, "#f08a00"); dot(12, 17, "#ffb400"); }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return wooden_marbles_run_8bit;
},
function(){
const brass_ruler_bookmark_8bit = (() => {
  // 真鍮の定規しおり　12fps・48コマ
  const S = 24, N = 48;
  const K = "#22152c";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  // 本体は内側2pxに収め、外周1pxを濃い輪郭にする
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  // 光や音符など輪郭を付けない要素
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function poly(pts, c) {
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const [ax, ay] = pts[i], [bx, by] = pts[j];
        if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) inside = !inside;
      }
      if (inside) px(x, y, c);
    }
  }
  function spark(x, y, c) {
    dot(x, y, "#ffffff"); dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c);
  }
  function wave(t, p, ph = 0) {
    return Math.sin(t / p * Math.PI * 2 + ph);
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
    poly([[2.6, 17], [14, 2.6], [19.4, 7], [8, 21.4]], "#f2bd2c");
    line(4, 17, 14, 4, "#ffe68a"); line(5, 17, 14, 5, "#ffe68a");
    line(8, 20, 18, 7, "#b7791a"); line(7, 20, 18, 6, "#d9961f");
    for (let i = 0; i < 6; i++) {
      const x = 6 + i * 2 - Math.floor(i / 4), y = 16 - Math.round(i * 2.4);
      px(x, y + 1, "#5a3408"); px(x + 1, y + 2, "#5a3408"); if (i % 2 === 0) px(x + 2, y + 3, "#5a3408");
    }
    const t = f % 24;
    if (t < 12) { const x = 5 + t, y = 17 - Math.round(t * 1.2); line(x, y, x + 2, y + 2, "#fffbe0"); }
    const s = Math.round(wave(f, 48) * 1.2);
    rect(15, 6, 2, 2, "#4a2a10");
    line(16, 6, 19, 8, "#c4202e"); line(19, 8, 19 + s * 0.4, 11, "#c4202e");
    rect(18 + Math.round(s * 0.5), 11, 3, 2, "#ffd34a");
    rect(17 + s, 13, 4, 4, "#e8323f"); rect(17 + s, 13, 1, 4, "#ff7a74"); px(18 + s, 17, "#e8323f"); px(20 + s, 17, "#9c1830"); px(19 + s, 15, "#9c1830"); px(19 + s, 16, "#9c1830");
    if (f % 48 > 36) spark(19, 3, "#e8a200");
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return brass_ruler_bookmark_8bit;
},
function(){
const bentwood_coat_stand_8bit = (() => {
  // 曲げ木のコート掛け柱　12fps・48コマ
  const S = 24, N = 48;
  const K = "#22152c";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  // 本体は内側2pxに収め、外周1pxを濃い輪郭にする
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  // 光や音符など輪郭を付けない要素
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function wave(t, p, ph = 0) {
    return Math.sin(t / p * Math.PI * 2 + ph);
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
    const s = Math.round(wave(f, 48));
    const C = "#9a5228", H = "#d98c48", D = "#64301a";
    const curve = (pts, c) => { for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c); };
    curve([[11, 9], [8, 9], [5, 7], [5 + s, 5]], C); curve([[12, 9], [15, 9], [18, 7], [18 + s, 5]], D);
    curve([[11, 7], [9, 6], [8 + s, 5]], H); curve([[12, 7], [14, 6], [15 + s, 5]], C);
    rect(4 + s, 4, 2, 2, H); rect(18 + s, 4, 2, 2, C); px(8 + s, 4, H); px(15 + s, 4, C);
    rect(11, 5, 2, 13, C); rect(11, 5, 1, 13, H); rect(10, 3, 4, 2, C); rect(10, 3, 2, 1, "#ffc27a");
    curve([[11, 13], [10, 16], [7, 18], [5, 21], [4, 21]], C); curve([[12, 13], [13, 16], [16, 18], [18, 21], [19, 21]], D);
    curve([[11, 16], [11, 21]], D); curve([[12, 16], [12, 21]], C);
    rect(8, 17, 8, 1, H); px(7, 17, C); px(16, 17, D);
    rect(10, 10, 4, 1, "#f0b044");
    const g = 4 + f % 24;
    if (g < 17) { px(11, g, "#ffe2a8"); px(11, g + 1, "#ffe2a8"); }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return bentwood_coat_stand_8bit;
},
function(){
const galvanometer_dial_8bit = (() => {
  // 検流計の揺れる針盤　12fps・48コマ
  const S = 24, N = 48;
  const K = "#22152c";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  // 本体は内側2pxに収め、外周1pxを濃い輪郭にする
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  // 光や音符など輪郭を付けない要素
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
    }
  }
  function spark(x, y, c) {
    dot(x, y, "#ffffff"); dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c);
  }
  function wave(t, p, ph = 0) {
    return Math.sin(t / p * Math.PI * 2 + ph);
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
    rect(5, 17, 14, 3, "#38283c"); rect(5, 17, 14, 1, "#6a5470"); rect(4, 20, 16, 1, "#251828");
    ell(11.5, 10.5, 8.6, 8.4, "#c88a16");
    ell(11, 10, 8, 7.8, "#ffd34a");
    ell(11.5, 10.5, 6.8, 6.6, "#8a5a10");
    ell(11.5, 10.5, 6, 5.8, "#fff6dc");
    for (const [x, y] of [[6, 10], [7, 8], [9, 6], [11, 5], [12, 5], [14, 6], [16, 8], [17, 10]]) px(x, y, "#4a3450");
    const a = -Math.PI / 2 + wave(f, 24) * 0.75 + wave(f, 8) * 0.14;
    line(11.5 + Math.cos(a), 14 + Math.sin(a), 11.5 + Math.cos(a) * 8, 14 + Math.sin(a) * 8, "#e01830");
    rect(10, 13, 4, 3, "#38283c"); px(11, 13, "#c8b8d0");
    rect(7, 18, 2, 1, "#ffd34a"); rect(15, 18, 2, 1, "#ffd34a");
    px(5, 8, "#fff8c0"); px(6, 6, "#fff8c0"); px(7, 5, "#fff8c0");
    if (f % 48 >= 38) spark(18, 4, "#d88800");
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return galvanometer_dial_8bit;
},
function(){
const pocket_synthesizer_8bit = (() => {
  // 小型ポケットシンセ機器　12fps・48コマ
  const S = 24, N = 48;
  const K = "#22152c";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  // 本体は内側2pxに収め、外周1pxを濃い輪郭にする
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  // 光や音符など輪郭を付けない要素
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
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
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    rect(4, 6, 16, 14, "#3a3450"); rect(3, 7, 18, 12, "#3a3450");
    rect(4, 6, 16, 1, "#8a7fae"); rect(3, 7, 1, 11, "#655c86"); rect(4, 19, 16, 1, "#241f34");
    for (let i = 0; i < 3; i++) {
      const x = 4 + i * 3, t = Math.floor((f + i * 8) / 6) % 4;
      rect(x, 8, 2, 3, "#e8323f"); rect(x, 8, 2, 1, "#ff8a80");
      px(x + [0, 1, 1, 0][t], 9 + [0, 0, 1, 1][t], "#ffffff");
    }
    rect(13, 8, 7, 4, "#0c3a2c");
    for (let i = 0; i < 7; i++) px(13 + i, 9.5 + Math.sin((i + f / 3) * Math.PI / 2.5 * 1.25) * 1.4, "#4dff9a");
    rect(4, 13, 16, 6, "#fffaf0");
    const key = [0, 2, 4, 3, 5, 1, 4, 2][Math.floor(f / 6)];
    rect(4 + key * 2, 13, 2, 6, "#ffc83a");
    for (let i = 1; i < 6; i++) rect(3 + i * 3, 13, 1, 6, "#8f88a8");
    for (const x of [5, 8, 14, 17]) rect(x, 13, 2, 3, "#1c1628");
    const p = f % 24, y = 5 - Math.floor(p / 8);
    const nx = f < 24 ? 6 : 17;
    dot(nx, y, "#e8388c"); dot(nx + 1, y - 1, "#e8388c"); dot(nx + 1, y - 2, "#e8388c"); dot(nx - 1, y, "#e8388c");
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return pocket_synthesizer_8bit;
},
function(){
const water_level_bell_8bit = (() => {
  // 水位警報の回転灯柱　12fps・48コマ
  const S = 24, N = 48;
  const K = "#22152c";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  // 本体は内側2pxに収め、外周1pxを濃い輪郭にする
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  // 光や音符など輪郭を付けない要素
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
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
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    rect(10, 10, 4, 9, "#ffd21e");
    for (let y = 10; y < 19; y++) for (let x = 10; x < 14; x++) if ((y + Math.floor((13 - x) / 2)) % 4 < 2) px(x, y, "#2a2030");
    rect(14, 11, 3, 4, "#8d9ab8"); rect(14, 11, 3, 1, "#dfe8f6"); px(15, 13, "#2a2030");
    rect(7, 19, 10, 1, "#c8d0e0"); rect(6, 20, 12, 1, "#7a849e");
    rect(8, 9, 8, 1, "#f0f4ff"); rect(8, 8, 8, 1, "#596078");
    rect(9, 4, 6, 4, "#e8182c"); rect(10, 3, 4, 1, "#ff5a5a");
    const p = Math.floor(f / 3) % 4;
    const lx = [9, 11, 13, 11][p];
    rect(lx, 4, 2, 4, p === 3 ? "#9c0c20" : "#ffb0a0"); if (p !== 3) rect(lx, 5, 2, 2, "#ffffff");
    const beam = (dir, big) => {
      const x = dir < 0 ? 7 : 16;
      for (let i = 0; i < (big ? 5 : 3); i++) {
        dot(x + dir * i, 5, "#ff3040");
        if (i > 1) { dot(x + dir * i, 4 - (i > 3 ? 1 : 0), "#ff8a70"); dot(x + dir * i, 6 + (i > 3 ? 1 : 0), "#ff8a70"); }
      }
    };
    if (p === 0) beam(-1, true); else if (p === 2) beam(1, true); else if (p === 1) { beam(-1, false); beam(1, false); }
    for (let x = 2; x < 22; x++) {
      const w = (x + Math.floor(f / 4)) % 6;
      if (x < 6 || x > 17) { dot(x, 20 - (w < 2 ? 1 : 0), "#8ee0ff"); dot(x, 21 - (w < 2 ? 1 : 0), "#1c74d8"); }
      dot(x, 21, w < 3 ? "#1c74d8" : "#124a9c");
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
return water_level_bell_8bit;
},
function(){
const misty_bamboo_bridge_8bit = (() => {
  // 朝霧の竹橋と渓流　12fps・48コマ
  const S = 24, N = 48;
  const K = "#22152c";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  // 本体は内側2pxに収め、外周1pxを濃い輪郭にする
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  // 光や音符など輪郭を付けない要素
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function wave(t, p, ph = 0) {
    return Math.sin(t / p * Math.PI * 2 + ph);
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
    rect(4, 3, 16, 18, "#d8f4ee"); rect(3, 4, 18, 16, "#d8f4ee");
    for (const x of [8, 14]) { rect(x, 4, 1, 9, "#9fd4bc"); px(x, 7, "#78b49c"); }
    rect(3, 13, 18, 3, "#8cc8b0");
    rect(3, 15, 18, 5, "#1f8ad0"); rect(4, 20, 16, 1, "#14609c");
    for (let i = 0; i < 6; i++) {
      const x = 4 + (i * 7 + Math.floor(f / 3)) % 16, y = 16 + (i * 2) % 5;
      px(x, y, "#c4f2ff"); if (x < 19) px(x + 1, y, "#6cd0f4");
    }
    rect(3, 17, 3, 3, "#5a6660"); px(4, 17, "#a0b0a0"); rect(18, 18, 3, 2, "#5a6660"); px(19, 18, "#a0b0a0");
    for (let x = 3; x < 21; x++) {
      const y = 12 + Math.round(Math.pow((x - 11.5) / 6, 2));
      px(x, y, "#e8a04c"); px(x, y + 1, "#8a4a1c"); px(x, y + 2, "#3c2410");
      if (x % 4 === 1) rect(x, y - 3, 1, 3, "#8a4a1c");
      px(x, y - 3, "#c47a30");
    }
    const bamboo = x => { rect(x, 3, 2, 14, "#2e9c3c"); rect(x, 3, 1, 14, "#8ade5a"); for (const y of [6, 11]) rect(x, y, 2, 1, "#145a28"); };
    bamboo(4); bamboo(18);
    const s = Math.round(wave(f, 48));
    art(6 + s, 4, ["GG..", ".GGg", "..g."], { G: "#3cb44a", g: "#1e7a32" });
    art(14 - s, 5, ["..GG", "gGG.", ".g.."], { G: "#3cb44a", g: "#1e7a32" });
    const m = Math.round(wave(f, 48, 1.6) * 3);
    rect(7 + m, 9, 6, 1, "#ffffff"); rect(10 - m, 14, 5, 1, "#f0fffc");
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return misty_bamboo_bridge_8bit;
}
]);
