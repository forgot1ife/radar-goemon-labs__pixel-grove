window.pixelBatch("8271-8bit",[
function(){
const sea_buckthorn_twig_8bit = (() => {
  // 沙棘の実る枝　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function R(x, y, w, h, c) {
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
    const s = Math.sin(f * TAU / 48);
    const off = y => Math.round(s * Math.max(0, 16 - y) / 12);
    for (let i = 0; i <= 15; i++) {
      const y = 19 - i, x = 3 + i + off(y);
      R(x, y, 2, 2, "#94603c"); px(x + 1, y + 1, "#5c3420");
    }
    // 銀緑の細葉
    for (const [x, y, dx, dy] of [[6, 12, -1, -1], [9, 9, -1, -1], [13, 5, -1, -1], [11, 16, 1, 1], [14, 13, 1, 1], [16, 9, 1, 1]]) {
      for (let i = 0; i < 4; i++) {
        const o = off(y + dy * i);
        px(x + dx * i + o, y + dy * i, i === 3 ? "#d8f4e0" : "#70bc94");
        if (i < 3) px(x + dx * i + o + dx, y + dy * i, "#2e7c60");
      }
    }
    // 枝を埋める橙の実
    const berries = [[5, 16], [4, 13], [8, 14], [6, 11], [9, 11], [12, 10], [9, 8], [11, 6], [14, 7], [13, 3], [16, 4]];
    berries.forEach(([x, y], k) => {
      const o = off(y);
      R(x + o, y, 3, 3, "#ff9812");
      px(x + o, y, "#ffc43c"); px(x + o + 1, y, "#ffc43c"); px(x + o, y + 1, "#ffc43c");
      px(x + o + 1, y + 1, "#fff088");
      px(x + o + 2, y + 2, "#8c2c04"); px(x + o + 1, y + 2, "#d04c04"); px(x + o + 2, y + 1, "#d04c04");
      const t = (f + k * 11) % 48;
      if (t < 5) { px(x + o + 1, y + 1, "#ffffff"); px(x + o, y + 1, "#ffffff"); px(x + o + 1, y, "#ffffff"); }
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
return sea_buckthorn_twig_8bit;
},
function(){
const mon_pine_needle_fae_8bit = (() => {
  // 松葉の森針精霊　12fps・48コマ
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
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function E(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function spark(x, y, t, core, arm) {
    dot(x, y, core);
    if (t === 2 || t === 3) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) dot(x + dx, y + dy, arm);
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
    const t = f % 48;
    const dx = t >= 8 && t < 20 ? (Math.floor(t / 2) % 2 ? 1 : -1) : 0;
    const puff = t < 16 ? 0 : t < 20 ? (t - 16) / 4 : t < 34 ? 1 : t < 42 ? (42 - t) / 8 : 0;
    const breathe = Math.floor(f / 12) % 2;
    // 松葉の針冠
    for (let k = 0; k < 9; k++) {
      const q = Math.PI * (1.0 + k / 8);
      const len = (k % 2 ? 7.2 : 7.6) + puff * (k % 2 ? 1 : 0.6);
      L(11 + dx + Math.cos(q) * 3, 12 + Math.sin(q) * 3, 11 + dx + Math.cos(q) * len, 12 + Math.sin(q) * len, k % 2 ? "#2c9c40" : "#58d058");
    }
    E(11 + dx, 10.5, 4.8, 3, "#238038");
    // 丸い体
    E(11 + dx, 15 - breathe * 0.3, 6, 5 + breathe * 0.3, "#b8743c");
    E(10 + dx, 14, 4.4, 3.4, "#d89854");
    E(11 + dx, 17, 3.6, 2, "#f0c888");
    R(7 + dx, 20, 3, 1, "#6a3c20"); R(13 + dx, 20, 3, 1, "#6a3c20");
    for (let x = 7; x <= 15; x += 2) px(x + dx, 9 + (x % 4 === 3 ? 1 : 0), "#58d058");
    // 赤い木の実
    for (const [x, y] of [[5, 9], [11, 7], [16, 10]]) {
      const bx = x + dx;
      R(bx - 1, y, 4, 2, K); R(bx, y - 1, 2, 4, K);
      R(bx, y, 2, 2, "#e8242c"); px(bx, y, "#ffb0a0"); px(bx + 1, y + 1, "#9c0c20");
    }
    // つぶらな目と頬
    const blink = t >= 44 && t < 47;
    for (const x of [8, 13]) {
      if (blink) R(x + dx, 14, 2, 1, K);
      else { R(x + dx, 13, 2, 3, K); px(x + dx, 13, "#ffffff"); }
    }
    R(6 + dx, 16, 2, 1, "#f46c70"); R(15 + dx, 16, 2, 1, "#f46c70");
    px(11 + dx, 16, K);
    if (puff === 1 && t < 28) { spark(3, 5, (t - 20) % 6, "#fff8b0", "#b8e850"); spark(19, 5, (t - 17) % 6, "#fff8b0", "#b8e850"); }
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
return mon_pine_needle_fae_8bit;
},
function(){
const web_regex_pattern_lens_8bit = (() => {
  // 検索式の虫眼鏡　12fps・48コマ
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
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function E(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  function spark(x, y, t, core, arm) {
    dot(x, y, core);
    if (t === 2 || t === 3) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) dot(x + dx, y + dy, arm);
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
    // 持ち手
    for (let i = 0; i < 4; i++) {
      R(15 + i, 15 + i, 3, 3, K);
    }
    for (let i = 0; i < 4; i++) {
      R(15 + i, 15 + i, 2, 2, "#2864d8"); px(15 + i, 15 + i, "#70b0ff");
    }
    E(10, 10, 8.6, 8.6, "#c8d4ec");
    for (let y = 2; y < 19; y++) for (let x = 2; x < 19; x++) {
      const d = Math.hypot(x - 10, y - 10);
      if (d <= 8.6 && d > 7 && x + y > 22) px(x, y, "#7884ac");
      else if (d <= 8.6 && d > 7 && x + y < 16) px(x, y, "#ffffff");
      else if (d <= 7) px(x, y, "#f8fcff");
    }
    // 周りの記号列
    const grey = "#8c98b8";
    for (const x of [7, 13]) R(x - 1, 4, 2, 2, grey);
    px(10, 4, grey); R(9, 5, 3, 1, grey);
    for (const x of [7, 10, 13]) {
      if (x === 10) R(x - 1, 14, 2, 2, grey);
      else { px(x, 14, grey); R(x - 1, 15, 3, 1, grey); }
    }
    // 青い強調帯が左から右へ
    const t = f % 48;
    const bx = t < 8 ? 4 : t < 18 ? 4 + Math.round((t - 8) * 0.7) : t < 28 ? 11 : t < 38 ? 11 + 0 : 4;
    const show2 = t >= 18 && t < 42;
    const bandX = t < 8 ? 4 : t < 20 ? 4 + Math.round((t - 8) * 7 / 12) : t < 38 ? 11 : 11 - Math.round((t - 38) * 7 / 10);
    R(bandX, 7, 6, 6, "#1c80f0");
    R(bandX, 7, 6, 1, "#60c0ff");
    if (show2) { R(4, 7, 6, 6, "#1c80f0"); R(4, 7, 6, 1, "#60c0ff"); }
    // 一致する二つの星
    const star = (x, on) => {
      const y = 10 - (on && Math.floor(f / 4) % 2 ? 1 : 0);
      const c = on ? "#ffffff" : "#4c5478";
      px(x, y - 2, c); R(x - 2, y - 1, 5, 1, c); R(x - 1, y, 3, 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c);
    };
    star(7, show2 || bandX <= 6);
    star(14, bandX >= 10);
    if (t % 24 < 6) spark(4, 4, t % 6, "#ffffff", "#90d0ff");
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
return web_regex_pattern_lens_8bit;
},
function(){
const animal_golden_lion_tamarin_8bit = (() => {
  // 黄金のライオンタマリン　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function E(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  function M(x, y, rows, pal) {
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
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const s = Math.sin(f * TAU / 24);
    // 長い尾
    const tail = [[12, 18], [13, 19], [14, 19], [15, 19], [16, 19], [17, 18], [18, 17], [19, 16], [19, 15], [19, 14], [19, 13], [18, 12]];
    tail.forEach(([x, y], i) => {
      const o = i > 7 ? Math.round(Math.sin(f * TAU / 48) * (i - 7) / 4) : 0;
      R(x + o - 1, y, 2, 2, i % 4 < 2 ? "#ffa414" : "#f08408");
      px(x + o - 1, y, "#ffd040");
    });
    // 体と手足
    E(10, 16, 4.4, 4, "#f08c0c");
    E(9.5, 15, 2.6, 3, "#ffc02c");
    R(5, 19, 4, 2, "#8a4418"); R(12, 19, 3, 2, "#8a4418");
    // ふわふわのたてがみ
    E(10, 9, 7.2, 6.8, "#f88c08");
    E(9.6, 8.4, 6, 5.6, "#ffae14");
    E(8.6, 7, 3.8, 3.4, "#ffd238");
    const w = Math.round(s);
    for (const [x, y, dx, dy, ph] of [[5, 4, -1, -1, 1], [10, 2, 0, 0, 0], [15, 4, 1, -1, 1], [3, 9, -1, 0, 0], [17, 9, 1, 0, 0], [4, 13, -1, 1, 1], [16, 13, 1, 1, 1]]) {
      const o = ph ? w : -w;
      px(x + (dy ? 0 : o * (dx || 1) > 0 ? dx : 0), y + (dy && o > 0 ? dy : 0), "#ffc024");
      px(x, y, "#ffb014");
    }
    px(10, 2, "#ffd238"); px(9 + w, 2, "#ffd238");
    px(7, 4, "#fff080"); px(8, 4, "#fff080"); px(6, 6, "#fff080");
    // 小さな顔
    M(5, 6, [
      "..d.....d..",
      ".dfd...dfd.",
      "dfffdddfffd",
      "dfffffffffd",
      "dfffffffffd",
      "dfffffffffd",
      "dffmmmmmffd",
      ".dmmmmmmmd.",
      "..dmmmmmd..",
      "...ddddd..."
    ], { d: "#7a2c0c", f: "#e89c6c", m: "#ffe0b8" });
    const blink = f % 48 >= 40 && f % 48 < 43;
    for (const x of [7, 12]) {
      if (blink) R(x, 10, 2, 1, K);
      else { R(x, 9, 2, 3, K); px(x, 9, "#ffffff"); }
    }
    R(9, 12, 3, 1, "#5a2410");
    px(10, 13, "#c85858");
    px(6, 12, "#f47068"); px(14, 12, "#f47068");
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
return animal_golden_lion_tamarin_8bit;
},
function(){
const food_patatas_bravas_8bit = (() => {
  // パタタスブラバス　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function M(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, t, core, arm) {
    dot(x, y, core);
    if (t === 2 || t === 3) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) dot(x + dx, y + dy, arm);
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
    // 素焼きの小皿
    M(2, 15, [
      "TTTTTTTTTTTTTTTTTTT",
      "tTTTTTTTTTTTTTTTTTt",
      "tttttttttttttttttqq",
      ".ttttttttttttttqqq.",
      "...qqqqqqqqqqqqq...",
      ".....qqqqqqqqq....."
    ], { T: "#e8804c", t: "#c05428", q: "#80301c" });
    // 角切り揚げ芋の山
    const cube = (x, y) => {
      R(x - 1, y, 7, 4, K); R(x, y - 1, 5, 6, K);
      R(x, y, 5, 4, "#f8b424");
      R(x, y, 4, 1, "#ffe474"); px(x, y + 1, "#ffe474");
      R(x + 4, y + 1, 1, 3, "#c8740c"); R(x + 1, y + 3, 3, 1, "#c8740c");
    };
    cube(9, 7);
    cube(5, 11); cube(13, 11);
    cube(9, 13);
    cube(3, 14); cube(15, 14);
    // 赤い辛味ソースと白いマヨ
    M(5, 7, [
      "....rrrrr....",
      "...rrrrrrr...",
      "..rrr.rr.rr..",
      ".rrr..rr..rr.",
      ".rr...rr...r.",
      "......r......"
    ], { r: "#e42418" });
    for (const [x, y] of [[9, 8], [6, 10], [14, 9]]) px(x, y, "#ff8060");
    const mayo = [[7, 11], [8, 10], [9, 11], [10, 10], [11, 9], [12, 10], [13, 11], [14, 10], [15, 11], [16, 12]];
    for (const [x, y] of mayo) { px(x, y, "#fffcec"); px(x, y + 1, "#f0dcb8"); }
    const h = Math.floor(f / 2) % 24;
    if (h < mayo.length) { px(mayo[h][0], mayo[h][1], "#ffffff"); px(mayo[h][0], mayo[h][1] - 1, "#ffffff"); }
    px(11, 7, "#3c9c30"); px(8, 9, "#3c9c30");
    // 湯気
    for (const [x, ph] of [[6, 0], [11, 8], [16, 16]]) {
      for (let k = 0; k < 5; k++) {
        if ((k * 2 + 48 - (f + ph) % 24) % 12 > 6) continue;
        const y = (x === 11 ? 6 : 8) - k;
        if (y >= 2) dot(x + Math.round(Math.sin(k * 1.3 - f * TAU / 24 + ph) * 0.9), y, k > 2 ? "#b4a8d0" : "#8c80ac");
      }
    }
    const t = f % 24;
    if (t < 6) spark(18, 9, t, "#ffffff", "#ffd040");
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
return food_patatas_bravas_8bit;
},
function(){
const hospital_chart_rack_cart_8bit = (() => {
  // カルテが縦に並ぶ回診カルテ台　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function wave(f, period, phase = 0) {
    return Math.sin(f / period * Math.PI * 2 + phase);
  }
  // 部品ごとに濃い輪郭を付けて重ねる
  function layer(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (top[i]) g[i] = top[i];
        else if ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S]) g[i] = K;
      }
    }
  }

  function scene(f) {
  const tone = { r: ["#ff8a7a", "#d92f3d"], b: ["#6fc0ff", "#1f66c9"], y: ["#ffe77a", "#eaa514"] };
  layer(() => {
    rect(20, 8, 2, 2, "#dfe8f5");
    rect(20, 9, 1, 7, "#8d9ab8");
  });
  layer(() => {
    let x = 4;
    [2, 2, 1, 2, 1, 2, 1, 2, 2, 1].forEach((w, i) => {
      const [hi, lo] = tone["rbyrybrbyr"[i]];
      const top = 5 + (i % 3 === 1 ? 1 : 0) + Math.round(wave(f, 24, -i * 0.7) * 0.7);
      rect(x, top, w, 14 - top, lo);
      rect(x, top, 1, 14 - top, hi);
      px(x, top + 3, "#ffffff");
      px(x, top + 4, "#ffffff");
      x += w;
    });
  });
  layer(() => {
    rect(3, 13, 18, 1, "#f4f8ff");
    rect(3, 14, 18, 2, "#a9b6d1");
    rect(5, 16, 1, 2, "#8d9ab8");
    rect(18, 16, 1, 2, "#8d9ab8");
  });
  const spoke = [[0, -1], [1, 0], [0, 1], [-1, 0]][Math.floor(f / 3) % 4];
  for (const cx of [6, 17]) {
    layer(() => {
      rect(cx - 1, 17, 3, 3, "#4d4a66");
      px(cx, 18, "#dfe8f5");
      px(cx + spoke[0], 18 + spoke[1], "#b9c4dc");
    });
  }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      ctx.fillStyle = g[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return hospital_chart_rack_cart_8bit;
},
function(){
const fencing_lame_vest_8bit = (() => {
  // 銀糸が輝くフェンシングの通電胴衣　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  // 部品ごとに濃い輪郭を付けて重ねる
  function layer(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (top[i]) g[i] = top[i];
        else if ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S]) g[i] = K;
      }
    }
  }

  function scene(f) {
  layer(() => {
    art(3, 3, [
      ".......WWWW.......",
      "....WWWWWWWWWW....",
      "..WWWWWWWWWWWWWw..",
      ".WWWWWWWWWWWWWWWw.",
      ".WWw.WWWWWWWW.WWw.",
      "WWw..WWWWWWWW..WWw",
      "WWw............WWw",
      "WWw............WWw",
      "WWw............WWw",
      "WWw............WWw",
      "WWw............WWw",
      "WWw............WWw",
      "WWw............WWw",
      "zzz............zzz",
      "www............www"
    ], { W: "#ffffff", w: "#b7c3de", z: "#e0e7f6" });
  });
  layer(() => {
    art(7, 5, [
      "VV......VV",
      "VVV....VVV",
      "VVVV..VVVV",
      "VVVVVVVVVV",
      "VVVVVVVVVV",
      "VVVVVVVVVV",
      "VVVVVVVVVV",
      "VVVVVVVVVV",
      "VVVVVVVVVV",
      "VVVVVVVVVV",
      "VVVVVVVVVV",
      ".VVVVVVVV.",
      "...VVVV...",
      "....VV...."
    ], { V: "#98a3bd" });
    const sweep = f % 48 * 1.1 - 8;
    for (let y = 5; y < 20; y++) for (let x = 7; x < 17; x++) {
      if (g[y * S + x] !== "#98a3bd") continue;
      let c = (x + y) % 2 ? "#8b95b0" : "#b4bfd8";
      if (x >= 14) c = (x + y) % 2 ? "#67708f" : "#8b95b0";
      const d = x + y - 9 - sweep;
      if (d >= 0 && d < 3) c = "#ffffff";
      else if (d >= -3 && d < 5) c = "#dbe7ff";
      px(x, y, c);
    }
  });
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      ctx.fillStyle = g[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return fencing_lame_vest_8bit;
},
function(){
const arctic_mukluk_boots_8bit = (() => {
  // 毛皮縁とビーズ飾りの極地ソフト靴　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function wave(f, period, phase = 0) {
    return Math.sin(f / period * Math.PI * 2 + phase);
  }
  // 部品ごとに濃い輪郭を付けて重ねる
  function layer(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (top[i]) g[i] = top[i];
        else if ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S]) g[i] = K;
      }
    }
  }

  function scene(f) {
  const sway = Math.round(wave(f, 24) * 0.8);
  function boot(x, y, leather, shade, seed) {
    layer(() => {
      rect(x + 3, y + 5, 6, 8, leather);
      rect(x, y + 9, 9, 4, leather);
      px(x, y + 9, "");
      g[(y + 9) * S + x] = "";
      rect(x + 7, y + 6, 2, 7, shade);
      rect(x, y + 12, 9, 1, "#5a3424");
      px(x + 1, y + 10, "#ffe6bd");
      px(x + 2, y + 10, "#ffe6bd");
    });
    layer(() => {
      rect(x + 3, y + 5, 6, 2, "#27346e");
      for (let i = 0; i < 6; i++) {
        let c = ["#e8343f", "#ffd23a", "#2fa8ff"][i % 3];
        if ((Math.floor(f / 4) + i + seed) % 6 === 0) c = "#ffffff";
        px(x + 3 + i, y + 5 + i % 2, c);
      }
    });
    layer(() => {
      rect(x + 2, y + 1, 8, 3, "#ffffff");
      px(x + 3 + sway, y, "#ffffff");
      px(x + 5 + sway, y, "#ffffff");
      px(x + 7 + sway, y, "#ffffff");
      for (let i = 0; i < 4; i++) px(x + 2 + i * 2 + (sway > 0 ? 1 : 0), y + 4, "#d5def2");
      rect(x + 8, y + 2, 2, 2, "#d5def2");
    });
  }
  boot(11, 3, "#c98f5a", "#a66d42", 3);
  boot(3, 7, "#e3ae72", "#bd8450", 0);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      ctx.fillStyle = g[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return arctic_mukluk_boots_8bit;
},
function(){
const brazilian_cafezinho_cup_8bit = (() => {
  // 小さな白カップに濃い泡のブラジル珈琲　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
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
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function oval(cx, cy, rx, ry, c) {
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
    }
  }
  function wave(f, period, phase = 0) {
    return Math.sin(f / period * Math.PI * 2 + phase);
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  // 部品ごとに濃い輪郭を付けて重ねる
  function layer(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (top[i]) g[i] = top[i];
        else if ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S]) g[i] = K;
      }
    }
  }

  function scene(f) {
  layer(() => {
    oval(11.5, 18, 9, 2.4, "#ffffff");
    rect(5, 19, 14, 1, "#b7c3de");
    rect(6, 18, 12, 1, "#d6def0");
  });
  layer(() => {
    art(16, 11, ["WWW.", "..WW", "..Ww", "www."], { W: "#ffffff", w: "#b7c3de" });
  });
  layer(() => {
    rect(6, 11, 11, 4, "#ffffff");
    rect(7, 15, 9, 2, "#ffffff");
    rect(8, 17, 7, 1, "#d6def0");
    rect(15, 11, 2, 4, "#c3cde8");
    rect(14, 15, 2, 2, "#c3cde8");
    rect(7, 13, 9, 1, "#1f9a62");
    rect(8, 14, 7, 1, "#ffc42e");
  });
  layer(() => {
    rect(7, 10, 9, 1, "#5a2414");
    rect(8, 9, 7, 1, "#7a3618");
    rect(9, 8, 5, 1, "#a8561f");
    px(9, 9, "#e09445");
    px(10, 8, "#f2b866");
    px(10 + Math.floor(f / 12) % 3 * 2, 10, "#c9772f");
  });
  for (let k = 0; k < 5; k++) {
    if ((k - Math.floor(f / 3) + 48) % 8 === 0) continue;
    dot(11.5 + wave(f, 24, k * 1.3) * 1.5, 6 - k, k > 2 ? "#b9aecb" : "#8f82a8");
  }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      ctx.fillStyle = g[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    for (const [x, y, c] of post) {
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
    return canvas;
  };
})();
return brazilian_cafezinho_cup_8bit;
},
function(){
const tin_carousel_airplanes_8bit = (() => {
  // 塔の周りを三機の飛行機が回る玩具　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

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
  // 部品ごとに濃い輪郭を付けて重ねる
  function layer(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (top[i]) g[i] = top[i];
        else if ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S]) g[i] = K;
      }
    }
  }

  function scene(f) {
  const planes = [["#ff4350", "#a91831"], ["#2f9bff", "#1650a8"], ["#ffd430", "#d98a10"]].map((c, k) => {
    const a = f / 48 * Math.PI * 2 + k * Math.PI * 2 / 3;
    return { c, a, x: Math.round(11.5 + Math.cos(a) * 7), y: Math.round(11.5 + Math.sin(a) * 3.5) };
  });
  function plane(p) {
    line(11.5, 5, p.x, p.y - 1, "#6d6a88");
    const dir = Math.sin(p.a) > 0 ? -1 : 1;
    layer(() => {
      rect(p.x - 1, p.y, 3, 2, p.c[0]);
      px(p.x - 2 * dir, p.y, p.c[0]);
      px(p.x - 2 * dir, p.y - 1, p.c[1]);
      px(p.x, p.y + 1, p.c[1]);
      px(p.x, p.y - 1, p.c[1]);
      px(p.x + 2 * dir, p.y + (f % 4 < 2 ? 0 : 1), "#e8f0ff");
    });
  }
  planes.filter(p => Math.sin(p.a) < 0).forEach(plane);
  layer(() => {
    for (let y = 6; y < 18; y++) {
      for (let x = 10; x < 14; x++) {
        const red = (y + x - 10) % 6 < 3;
        px(x, y, red ? (x === 13 ? "#a91831" : "#e8303f") : (x === 13 ? "#b9c4dc" : "#ffffff"));
      }
    }
    rect(9, 5, 6, 1, "#ffc42e");
    rect(10, 4, 4, 1, "#ffe580");
    rect(11, 2, 2, 2, "#ffc42e");
    px(11, 2, "#fff6c0");
  });
  layer(() => {
    rect(8, 18, 8, 1, "#e8f0ff");
    rect(7, 19, 10, 2, "#7d8db5");
  });
  planes.filter(p => Math.sin(p.a) >= 0).forEach(plane);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      ctx.fillStyle = g[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return tin_carousel_airplanes_8bit;
}
]);
