window.pixelBatch("8141-8bit",[
function(){
const char_marquetry_inlay_8bit = (() => {
  // 寄木師　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 重なる部品は濃い線で区切る
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (top[i]) g[i] = top[i];
        else if (g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = K;
      }
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, k, c) {
    if (k < 0 || k > 5) return;
    dot(x, y, "#ffffff");
    if (k >= 1 && k <= 4) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) dot(x + a, y + b, c);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const t = f;
    const nod = t >= 30 && t < 42 ? (t % 6 < 3 ? 1 : 0) : 0;
    const drop = Math.max(0, Math.min(1, (t - 6) / 12, (46 - t) / 6));
    // 作業シャツと茶色のエプロン
    part(() => { rect(6, 11, 12, 6, "#f0ecf8"); rect(16, 11, 2, 6, "#bcb4d4"); rect(9, 11, 6, 6, "#a8643c"); rect(9, 11, 1, 2, "#7a4228"); rect(14, 11, 1, 2, "#7a4228"); });
    // 頭
    part(() => {
      const y = 2 + nod;
      rect(8, y + 1, 8, 8, "#ffd0a8");
      rect(8, y, 8, 3, "#7a3c28"); rect(7, y + 1, 1, 5, "#7a3c28"); rect(16, y + 1, 1, 5, "#7a3c28");
      px(9, y + 3, "#7a3c28"); px(10, y + 3, "#7a3c28"); px(10, y, "#b86840"); px(11, y, "#b86840");
      if (t >= 30 && t < 42) { px(9, y + 5, K); px(10, y + 4, K); px(11, y + 5, K); px(12, y + 5, K); px(13, y + 4, K); px(14, y + 5, K); }
      else { rect(10, y + 4, 1, 2, K); rect(13, y + 4, 1, 2, K); }
      px(9, y + 6, "#ff8880"); px(14, y + 6, "#ff8880");
      px(11, y + 7, "#c85050"); px(12, y + 7, "#c85050");
    });
    // 寄木の板
    part(() => {
      rect(3, 16, 18, 5, "#c88848");
      for (let y = 17; y <= 19; y++) {
        for (let x = 4; x <= 19; x++) {
          const k = (Math.floor((x + y) / 2) + Math.floor((x - y + 24) / 2)) % 3;
          px(x, y, ["#f0c878", "#8c4428", "#c05c38"][k]);
        }
      }
      rect(3, 20, 18, 1, "#7a4228");
    });
    if (drop < 1) rect(11, 17, 2, 2, "#4a2420");
    // 左手は板を押さえ、右手のピンセットで木片を置く
    part(() => { rect(4, 12, 2, 3, "#f0ecf8"); rect(4, 15, 3, 2, "#ffd0a8"); });
    const x = Math.round(15 - drop * 3), y = Math.round(12 + drop * 5);
    part(() => { rect(18, 12, 2, 3, "#bcb4d4"); line(18, 14, x + 3, y - 1, "#bcb4d4"); rect(x + 2, y - 2, 2, 2, "#ffd0a8"); });
    line(x + 2, y - 1, x + 1, y, "#d8e0f0");
    part(() => { px(x, y, "#ffe090"); px(x + 1, y, "#f0b050"); px(x, y + 1, "#f0b050"); px(x - 1, y, "#ffe090"); });
    spark(12, 17, t - 20, "#fff0a0");
    spark(19, 5, t - 32, "#ffe060");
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
return char_marquetry_inlay_8bit;
},
function(){
const web_grid_masonry_layout_8bit = (() => {
  // 高さ違いのタイル配置　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  // 重なる部品は濃い線で区切る
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (top[i]) g[i] = top[i];
        else if (g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = K;
      }
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, k, c) {
    if (k < 0 || k > 5) return;
    dot(x, y, "#ffffff");
    if (k >= 1 && k <= 4) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) dot(x + a, y + b, c);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    // ブラウザ枠
    rect(3, 3, 18, 18, "#f4f4fc"); rect(3, 3, 18, 3, "#7078b0");
    g[3 * S + 3] = g[3 * S + 20] = g[20 * S + 3] = g[20 * S + 20] = "";
    px(5, 4, "#ff6870"); px(7, 4, "#ffd040"); px(9, 4, "#60e080"); rect(12, 4, 7, 1, "#c8ccec");
    // 列ごとの高さが入れ替わりながら噛み合う
    const s = Math.max(0, Math.min(1, (f - 8) / 8, (40 - f) / 8));
    const a = 4 + Math.round(s * 3), b = 7 - Math.round(s * 3);
    const lift = i => { const t = f - i * 4; return t >= 4 && t < 10 ? 1 : 0; };
    function card(x, y, h, i, c) {
      const up = lift(i);
      part(() => {
        rect(x, y - up, 6, h, c[1]);
        rect(x, y - up, 6, 1, c[0]);
        rect(x + 1, y + h - 2 - up, 4, 1, c[2]);
        if (h >= 6) { px(x + 1, y + 2 - up, "#ffffff"); px(x + 2, y + 1 - up, "#ffffff"); }
      });
    }
    card(5, 7, a, 0, ["#90d0ff", "#3888f0", "#d8f0ff"]);
    card(13, 7, b, 1, ["#a8f0a0", "#30b860", "#e0ffd8"]);
    card(5, 8 + a, 11 - a, 2, ["#fff0a0", "#f8b820", "#fff8d8"]);
    card(13, 8 + b, 11 - b, 3, ["#ffc0d8", "#f06098", "#ffe4f0"]);
    spark(19, 7, f - 18, "#fff0a0");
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
return web_grid_masonry_layout_8bit;
},
function(){
const animal_greater_sage_grouse_8bit = (() => {
  // キジオライチョウ　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const [xi, yi] = p[i], [xj, yj] = p[j];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) px(x, y, c);
      }
    }
  }
  // 重なる部品は濃い線で区切る
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (top[i]) g[i] = top[i];
        else if (g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = K;
      }
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const puff = Math.max(0, Math.min(1, (f - 8) / 10, (40 - f) / 10));
    const sw = Math.sin(f * Math.PI / 8);
    const d = sw > 0.5 ? 1 : sw < -0.5 ? -1 : 0;
    // 扇状の尖った尾羽
    [[3, 7], [3, 11], [5, 4], [8, 3], [3, 15]].forEach(([x, y], i) => {
      const tx = x + (i % 2 ? 0 : Math.max(0, d)), ty = y + (i % 2 ? d : 0);
      part(() => {
        poly([[tx, ty], [11.5, 12], [9, 16]], i % 2 ? "#7a5440" : "#a87c58");
        line(tx, ty, 9, 14, i % 2 ? "#a87c58" : "#d0a878");
        px(tx, ty, "#e8d4b0");
      });
    });
    // 胴と脚
    rect(10, 18, 1, 2, "#e8a830"); rect(14, 18, 1, 2, "#e8a830"); rect(10, 20, 3, 1, "#e8a830"); rect(14, 20, 3, 1, "#e8a830");
    part(() => { ell(10.5, 14.5, 4.8, 4.2, "#8c6448"); px(8, 14, "#c09870"); px(10, 16, "#c09870"); px(7, 16, "#5c3c30"); px(9, 13, "#5c3c30"); px(11, 17, "#5c3c30"); });
    // 頭
    part(() => {
      rect(13, 4, 4, 6, "#5c4034"); rect(14, 3, 3, 1, "#5c4034");
      px(14, 3, "#ffd028"); px(15, 3, "#ffd028"); px(15, 5, "#ffffff"); px(16, 5, K);
      rect(17, 6, 2, 1, "#c0b8c8"); rect(13, 8, 4, 1, "#f0ecf8");
    });
    // 白いふわふわの襟羽根
    const r = 4.6 + puff * 0.8;
    part(() => {
      ell(15, 13.5, r, r, "#f8f6ff");
      ell(13.5, 16, 3, 2.4, "#f8f6ff");
      px(13, 17, "#c8c0e0"); px(16, 17, "#c8c0e0"); px(12, 15, "#c8c0e0"); px(18, 16, "#c8c0e0");
      px(14, 9, "#c8c0e0"); px(12, 11, "#c8c0e0");
    });
    // ぷくーっと膨らむ二つの黄色い袋
    const sr = 1.1 + puff * 1.2;
    part(() => { ell(13.6 - puff * 0.5, 13, sr, sr, "#ffc810"); px(13 - puff, 12, "#fff6a0"); });
    part(() => { ell(17.4 + puff * 0.2, 13, sr, sr, "#ffc810"); px(17, 12, "#fff6a0"); });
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
return animal_greater_sage_grouse_8bit;
},
function(){
const food_monjayaki_spatula_8bit = (() => {
  // 鉄板のもんじゃ焼き　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const [xi, yi] = p[i], [xj, yj] = p[j];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) px(x, y, c);
      }
    }
  }
  // 重なる部品は濃い線で区切る
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (top[i]) g[i] = top[i];
        else if (g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = K;
      }
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, k, c) {
    if (k < 0 || k > 5) return;
    dot(x, y, "#ffffff");
    if (k >= 1 && k <= 4) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) dot(x + a, y + b, c);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    // 黒い丸鉄板
    ell(11.5, 15, 9.2, 5.6, "#3c3458");
    ell(11.5, 14, 9.2, 5, "#6c648c");
    ell(11.5, 14, 8, 4.1, "#2c2440");
    // こんがり生地
    part(() => {
      ell(11, 14, 6.4, 3.3, "#d88820");
      ell(10.5, 13.6, 5, 2.4, "#f8c450");
      for (const [x, y] of [[6, 14], [8, 16], [13, 16], [15, 13], [9, 12]]) px(x, y, "#a85010");
      for (const [x, y] of [[9, 14], [10, 14], [10, 13], [12, 15]]) px(x, y, "#e8283c");
      for (const [x, y] of [[7, 13], [12, 12], [8, 15], [13, 14], [11, 16]]) px(x, y, "#28904c");
    });
    // ぷくぷく泡
    [[8, 14, 0], [12, 13, 16], [14, 15, 32], [10, 16, 40]].forEach(([x, y, s]) => {
      const t = (f - s + N) % N;
      if (t < 6) px(x, y, "#fff4b8");
      else if (t < 12) { rect(x - 1, y - 1, 2, 2, "#ffe890"); px(x - 1, y - 1, "#ffffff"); }
      else if (t < 15) { dot(x - 1, y - 2, "#fff8d0"); dot(x + 1, y - 1, "#fff8d0"); }
    });
    // 小さな銀ヘラ
    part(() => { poly([[12, 14.5], [15, 11.5], [18, 14.5], [15, 17.5]], "#d8e0f4"); line(13, 14, 15, 12, "#ffffff"); line(15, 16, 17, 14, "#8c94b8"); });
    part(() => { line(16, 13, 18, 11, "#a8b0cc"); line(18, 11, 20, 8, "#b86830"); line(19, 11, 20, 10, "#7a3c20"); px(19, 8, "#e8a060"); });
    spark(15, 14, f - 20, "#c8e8ff");
    // 香ばしい湯気
    for (let s = 0; s < 3; s++) {
      for (let k = 0; k < 6; k++) {
        if ((k - Math.floor(f / 2) + s * 3 + 48) % 6 >= 4) continue;
        dot(6 + s * 4 + Math.round(Math.sin(k * 1.2 - f * Math.PI / 12 + s * 2) * 0.8), 8 - k + (s === 1 ? -1 : 0), "#968db3");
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
return food_monjayaki_spatula_8bit;
},
function(){
const giraffe_ossicone_horns_8bit = (() => {
  // キリンの角　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const [xi, yi] = p[i], [xj, yj] = p[j];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) px(x, y, c);
      }
    }
  }
  // 重なる部品は濃い線で区切る
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (top[i]) g[i] = top[i];
        else if (g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = K;
      }
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const w = Math.sin(f * Math.PI / 12);
    const d = w > 0.4 ? 1 : w < -0.4 ? -1 : 0;
    const ear = f >= 30 && f < 36 ? 1 : 0;
    // 飴色の短い二本角
    part(() => { rect(8, 5, 2, 7, "#e8a040"); px(8, 6, "#ffd070"); px(8, 7, "#ffd070"); px(9, 9, "#b86820"); });
    part(() => { rect(14, 5, 2, 7, "#e8a040"); px(14, 6, "#ffd070"); px(14, 7, "#ffd070"); px(15, 9, "#b86820"); });
    // 風に揺れる房毛
    for (const x of [7, 13]) {
      part(() => {
        rect(x + d, 3, 4, 2, "#5a2c20"); rect(x + 1, 5, 2, 1, "#5a2c20");
        px(x + d * 2, 2, "#8c4c2c"); px(x + 2 + d, 2, "#8c4c2c"); px(x + 1 + d, 3, "#a86438");
      });
    }
    // 耳
    part(() => { poly([[3, 11 + ear], [7, 11], [9, 15], [5, 15]], "#f0b040"); line(4, 12 + ear, 6, 13, "#ff9880"); });
    part(() => { poly([[21, 11 + ear], [17, 11], [15, 15], [19, 15]], "#f0b040"); line(19, 12 + ear, 17, 13, "#ff9880"); });
    // 斑点の頭頂と顔
    part(() => {
      ell(11.5, 14.5, 5.6, 4.8, "#ffc850");
      rect(8, 10, 2, 2, "#b86028"); rect(11, 11, 2, 2, "#b86028"); rect(15, 12, 2, 2, "#b86028"); px(7, 13, "#b86028"); px(14, 10, "#b86028");
    });
    if (f >= 18 && f < 21) { rect(8, 14, 2, 1, K); rect(14, 14, 2, 1, K); }
    else { rect(8, 13, 2, 2, K); rect(14, 13, 2, 2, K); px(8, 13, "#ffffff"); px(14, 13, "#ffffff"); }
    part(() => { ell(11.5, 18.8, 4.2, 2, "#ffe8b8"); px(10, 18, "#8c4c2c"); px(13, 18, "#8c4c2c"); rect(11, 20, 2, 1, "#d8a070"); });
    // サバンナの風
    const s = f % 24;
    if (s < 12) { dot(2 + s, 8, "#e0b860"); dot(3 + s, 8, "#e0b860"); }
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
return giraffe_ossicone_horns_8bit;
},
function(){
const ceramic_lemon_reamer_jug_8bit = (() => {
  // レモン搾り壺　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const [xi, yi] = p[i], [xj, yj] = p[j];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) px(x, y, c);
      }
    }
  }
  // 重なる部品は濃い線で区切る
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (top[i]) g[i] = top[i];
        else if (g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = K;
      }
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, k, c) {
    if (k < 0 || k > 5) return;
    dot(x, y, "#ffffff");
    if (k >= 1 && k <= 4) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) dot(x + a, y + b, c);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    // 取っ手と注ぎ口
    part(() => { rect(3, 13, 4, 2, "#a8e0f0"); rect(3, 15, 2, 3, "#88c8e0"); rect(3, 18, 4, 1, "#68a8c8"); });
    part(() => { poly([[17, 13], [21, 11.5], [17, 17]], "#88c8e0"); });
    // 淡い水色の陶器壺
    part(() => {
      rect(6, 13, 12, 6, "#a8e0f0"); rect(7, 19, 10, 2, "#68a8c8");
      rect(15, 13, 3, 6, "#88c8e0"); rect(7, 14, 1, 4, "#e8fcff");
      ell(11.5, 16.5, 1.6, 1.6, "#ffd828"); px(11, 16, "#fff8a0"); px(12, 17, "#e8a818");
    });
    // 覗く黄色い汁
    part(() => { rect(5, 11, 14, 2, "#ffd020"); rect(6, 11, 4, 1, "#fff080"); });
    const t = f - 4;
    // 波型の搾り山
    part(() => {
      poly([[11.6, 2], [16, 10], [7, 10]], "#c8f0fc");
      rect(11, 3, 2, 2, "#c8f0fc");
      line(11, 4, 9, 9, "#f4feff"); line(12, 4, 12, 9, "#78b8d8"); line(13, 5, 14, 9, "#78b8d8");
      rect(5, 10, 14, 1, "#e8fcff");
    });
    // 一粒の雫が山を伝って落ちる
    let x = 0, y = 0;
    if (t >= 0 && t < 12) { x = 13 + t / 4; y = 4 + t / 2; }
    else if (t >= 12 && t < 20) { x = 16 + (t - 12) / 8; y = 10 + (t - 12) * (t - 12) / 14; }
    if (x) {
      part(() => { rect(Math.round(x), Math.round(y), 2, 2, "#ffd820"); px(Math.round(x), Math.round(y) - 1, "#ffe860"); px(Math.round(x), Math.round(y), "#fff8b0"); });
    }
    if (t >= 20 && t < 25) { dot(16, 10, "#fff6a0"); dot(20, 10, "#fff6a0"); dot(18, 9, "#ffd820"); }
    spark(9, 8, f - 32, "#ffffff");
    spark(6, 11, f - 40, "#fff0a0");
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
return ceramic_lemon_reamer_jug_8bit;
},
function(){
const fx_celestial_clockwork_8bit = (() => {
  // 刻の魔法輪　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 重なる部品は濃い線で区切る
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (top[i]) g[i] = top[i];
        else if (g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = K;
      }
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, k, c) {
    if (k < 0 || k > 5) return;
    dot(x, y, "#ffffff");
    if (k >= 1 && k <= 4) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) dot(x + a, y + b, c);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const cx = 11.5, cy = 11.5, p = f / N;
    // 蒼い魔法円盤
    for (let y = 2; y <= 21; y++) {
      for (let x = 2; x <= 21; x++) {
        const d = Math.hypot(x - cx, y - cy);
        if (d > 9.3) continue;
        px(x, y, d > 8.2 ? "#88e8ff" : d > 7 ? "#2878d8" : d > 6.2 ? "#58b8f8" : "#1c2c78");
      }
    }
    for (let i = 0; i < 8; i++) {
      const a = (i + p) / 8 * Math.PI * 2;
      px(cx + Math.cos(a) * 7.6, cy + Math.sin(a) * 7.6, "#ffffff");
    }
    // 星結び線
    const stars = [[6, 8], [11, 5], [17, 11], [8, 17], [15, 18]];
    [[0, 1], [1, 2], [2, 4], [4, 3], [3, 0]].forEach(([a, b]) => line(stars[a][0], stars[a][1], stars[b][0], stars[b][1], "#70a8f0"));
    // 互いに逆回転する黄金歯車
    function gear(gx, gy, r, teeth, rot) {
      part(() => {
        for (let y = 0; y < S; y++) {
          for (let x = 0; x < S; x++) {
            const d = Math.hypot(x - gx, y - gy);
            const tooth = Math.cos((Math.atan2(y - gy, x - gx) - rot) * teeth) > 0.1;
            if (d <= r - 0.6 || (tooth && d <= r + 0.7)) px(x, y, (x - gx) + (y - gy) < -1 ? "#fff080" : (x - gx) + (y - gy) > 1.5 ? "#c88018" : "#ffc030");
          }
        }
        px(gx, gy, "#e83868");
      });
    }
    gear(9, 12, 3.3, 6, p * Math.PI * 2 * 2 / 6);
    gear(15, 9, 2.2, 5, -p * Math.PI * 2 * 3 / 5);
    gear(14, 15, 2, 4, -p * Math.PI * 2 * 2 / 4 + 0.6);
    // 頂点の瞬き
    stars.forEach(([x, y], i) => {
      dot(x, y, "#ffffff");
      spark(x, y, (f - i * 9 + N) % N, "#b0f0ff");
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
return fx_celestial_clockwork_8bit;
},
function(){
const pin_the_tail_donkey_8bit = (() => {
  // 尾貼りロバ　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 重なる部品は濃い線で区切る
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (top[i]) g[i] = top[i];
        else if (g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = K;
      }
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, k, c) {
    if (k < 0 || k > 5) return;
    dot(x, y, "#ffffff");
    if (k >= 1 && k <= 4) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) dot(x + a, y + b, c);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    // 壁に貼った紙
    rect(3, 3, 18, 18, "#fff0cc"); rect(3, 19, 18, 2, "#ead49c");
    rect(3, 3, 2, 2, "#ff5890"); rect(19, 3, 2, 2, "#3888f0");
    // 灰色の紙ロバ（胴と脚）
    part(() => {
      rect(9, 11, 8, 5, "#a8a8c4"); rect(10, 11, 6, 1, "#d0d0e4");
      rect(9, 16, 2, 3, "#8484a4"); rect(14, 16, 2, 3, "#8484a4");
    });
    // 長い耳と大きな頭
    part(() => {
      rect(6, 4, 2, 4, "#a8a8c4"); rect(10, 4, 2, 4, "#8484a4"); px(6, 5, "#ff9aa8"); px(6, 6, "#ff9aa8");
      rect(6, 8, 6, 5, "#a8a8c4"); rect(7, 8, 4, 1, "#d0d0e4");
      rect(5, 11, 5, 3, "#f4f4ff"); px(6, 12, "#70708c");
      px(7, 9, "#ffffff"); rect(8, 9, 1, 2, K);
    });
    // ゆらゆら近づいてお尻に収まる尻尾
    const s = Math.max(0, Math.min(1, (f - 4) / 20, (48 - f) / 8));
    const wob = Math.round(Math.sin(f * Math.PI / 6) * (1 - s));
    const x = Math.round(18 - s) + wob, y = Math.round(6 + s * 5);
    part(() => {
      line(x, y + 1, x + 1, y + 4, "#8484a4");
      rect(x, y + 4, 3, 3, "#5c3c48"); px(x, y + 5, "#a06878"); px(x + 1, y + 7, "#5c3c48");
    });
    part(() => { rect(x - 1, y - 1, 2, 2, "#e81c38"); px(x - 1, y - 1, "#ffb0a8"); });
    spark(16, 10, f - 26, "#ffd040");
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
return pin_the_tail_donkey_8bit;
},
function(){
const electric_jar_opener_dome_8bit = (() => {
  // 電動開栓器　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  // 重なる部品は濃い線で区切る
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (top[i]) g[i] = top[i];
        else if (g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = K;
      }
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, k, c) {
    if (k < 0 || k > 5) return;
    dot(x, y, "#ffffff");
    if (k >= 1 && k <= 4) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) dot(x + a, y + b, c);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const on = f >= 8 && f < 38;
    const turn = on ? Math.floor((f - 8) / 2) % 4 : 0;
    const lift = f >= 26 && f < 42 ? 1 : 0;
    const buzz = on && f < 26 ? f % 2 : 0;
    // 赤いジャム瓶
    part(() => {
      rect(7, 14, 10, 1, "#ff8890");
      rect(6, 15, 12, 5, "#e01c38"); rect(7, 20, 10, 1, "#981030");
      rect(16, 15, 2, 5, "#981030"); px(7, 15, "#ffc0c0"); px(7, 19, "#ffc0c0");
    });
    part(() => { rect(8, 16, 7, 3, "#fff0c8"); rect(10, 17, 3, 2, "#e83050"); px(11, 16, "#38a048"); px(10, 16, "#38a048"); });
    // 金色の蓋（回転の刻み目が流れる）
    part(() => {
      rect(6, 12 - lift, 12, 2, "#ffc830");
      for (let x = 6; x <= 17; x++) if ((x + turn) % 4 === 0) { px(x, 12 - lift, "#b87810"); px(x, 13 - lift, "#b87810"); } else if ((x + turn) % 4 === 1) px(x, 12 - lift, "#fff4a0");
    });
    // 蓋を掴む銀の爪
    const grip = on ? 1 : 0;
    part(() => { rect(3 + grip, 10, 3, 2, "#c4cce0"); rect(4 + grip, 12, 2, 2, "#8890b0"); });
    part(() => { rect(18 - grip, 10, 3, 2, "#c4cce0"); rect(18 - grip, 12, 2, 2, "#8890b0"); });
    // 白いドーム本体
    part(() => {
      ell(11.5 + buzz, 10, 7.6, 6.8, (x, y) => y > 10 ? "" : x > 15 ? "#c8d0e8" : "#f8fbff");
      rect(4 + buzz, 10, 16, 1, "#9ca4c4");
      line(6 + buzz, 7, 8 + buzz, 5, "#ffffff");
    });
    part(() => { rect(10 + buzz, 4, 4, 3, on && f % 6 < 4 ? "#50ff80" : "#388868"); px(10 + buzz, 4, "#d8ffe0"); });
    rect(7 + buzz, 8, 2, 1, "#8890b0"); rect(15 + buzz, 8, 2, 1, "#e85058");
    if (on) {
      const k = f % 8 < 4 ? 0 : 1;
      dot(2, 14 + k, "#8ca8e0"); dot(21, 15 - k, "#8ca8e0"); dot(3, 16 + k, "#8ca8e0"); dot(20, 17 - k, "#8ca8e0");
    }
    spark(19, 4, f - 28, "#90ffb0");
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
return electric_jar_opener_dome_8bit;
},
function(){
const brass_proportional_divider_8bit = (() => {
  // 真鍮の比例コンパス　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  // 重なる部品は濃い線で区切る
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (top[i]) g[i] = top[i];
        else if (g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = K;
      }
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, k, c) {
    if (k < 0 || k > 5) return;
    dot(x, y, "#ffffff");
    if (k >= 1 && k <= 4) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) dot(x + a, y + b, c);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const o = (1 - Math.cos(f / N * Math.PI * 2)) / 2;
    const w = 3 + o * 4.2;
    const top = 2.5, bot = 20;
    const py = top + (bot - top) / 1.65;
    const cx = 11.5;
    // 上下の脚がX字に交差して開閉する
    function leg(dir, light, dark) {
      const x0 = cx - dir * w, x1 = cx + dir * w * 0.65;
      part(() => {
        line(x0 - 0.5, top + 2, x1 - 0.5, bot - 2, light);
        line(x0 + 0.5, top + 2, x1 + 0.5, bot - 2, dark);
        // 銀の針先
        line(x0, top, x0 + (x1 - x0) * 0.1, top + 2, "#e8f0ff");
        line(x1 - (x1 - x0) * 0.1, bot - 2, x1, bot, "#e8f0ff");
      });
    }
    leg(-1, "#f0b830", "#a86818");
    leg(1, "#ffe070", "#c88820");
    // 中央の可動つまみ
    part(() => {
      ell(cx, py, 2.3, 2.3, "#ffd048");
      px(11, py - 1, "#fff8b0"); px(10, py, "#fff8b0");
      px(12, py + 1, "#a86818");
      px(11, py, "#584070"); px(12, py, "#584070");
    });
    // 両端の針先がきらめく
    spark(Math.round(cx - w), 3, f - 20, "#b8e0ff");
    spark(Math.round(cx + w), 3, f - 26, "#b8e0ff");
    spark(Math.round(cx - w * 0.65), 19, f - 32, "#fff0a0");
    spark(Math.round(cx + w * 0.65), 19, (f - 44 + N) % N, "#fff0a0");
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
return brass_proportional_divider_8bit;
}
]);
