window.pixelBatch("9041-8bit",[
function(){
const deco_potted_succulent_8bit = (() => {
  const S = 24, N = 36;
  const K = "#261723";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function map(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function spark(x, y, s, c) {
    dot(x, y, c);
    if (s >= 2) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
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
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const pal = {
    L: "#b3f098", G: "#5fc46a", g: "#34854d", d: "#1f5438", R: "#f28aa0",
    S: "#523127", T: "#e67e4d", t: "#c2562d", b: "#8a351d"
  };

  const pot = [
    "TTTTTTTttttttb",
    "tTTTTTTttttttb",
    ".bbbbbbbbbbbb.",
    ".TTTTTTtttttb.",
    "..TTTTtttttb..",
    "..TTTTtttttb..",
    "..ttttttbbtb..",
    "...bbbbbbbb..."
  ];

  const topLeaf = [
    ".....LRRL.....",
    "..RLdLGGLLdLR.",
    ".RGLdGLLGLdGR.",
    ".LGdGgLLgGdGL.",
    "RGGdGLLGGLdGGR",
    "LGgGGdLLdGGgGL",
    ".dGgGdGGdgGgG.",
    "..ddGdGGdGdd..",
    "...dSSSSSSd..."
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    const sway = Math.sin(f / N * Math.PI * 2);
    const dx = sway > 0.55 ? 1 : sway < -0.55 ? -1 : 0;

    map(5, 13, pot, pal);
    topLeaf.forEach((row, j) => {
      const ox = j < 3 ? dx : j < 5 ? (dx && (f % 18 < 9) ? dx : 0) : 0;
      for (let i = 0; i < row.length; i++) px(5 + ox + i, 4 + j, pal[row[i]]);
    });
    // 葉の縁の瑞々しい光
    const edge = [[6, 5], [10, 4], [15, 5], [6, 7], [17, 7], [12, 8], [9, 9]];
    const idx = Math.floor(f / 3) % edge.length;
    const [ex, ey] = edge[idx];
    px(ex + (ey < 7 ? dx : 0), ey, "#f4ffe8");
    const [ex2, ey2] = edge[(idx + 3) % edge.length];
    px(ex2 + (ey2 < 7 ? dx : 0), ey2, "#d8ffd4");

    px(6, 13, "#ffa87a");
    px(7, 13, "#ffa87a");
    px(7, 16, "#ffa87a");
    px(8, 17, "#f79765");

    const p1 = (f + 4) % 36;
    if (p1 < 8) spark(4, 5, p1 >= 2 && p1 <= 5 ? 2 : 1, "#ffffd4");
    const p2 = (f + 22) % 36;
    if (p2 < 8) spark(19, 4, p2 >= 2 && p2 <= 5 ? 2 : 1, "#d9ffe8");

    flush();
    return canvas;
  };
})();
return deco_potted_succulent_8bit;
},
function(){
const deco_glass_vase_rose_8bit = (() => {
  const S = 24, N = 36;
  const K = "#1f182e";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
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
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const pal = {
    P: "#ffa3b3", r: "#ff4763", R: "#d41e38", D: "#7d102b",
    G: "#66cf66", g: "#34944d", d: "#1d5c35",
    W: "#ffffff", B: "#b5ebff", b: "#66b8e8", c: "#347bb5"
  };

  const rose = [
    "...rRRr...",
    ".PrRDDRrP.",
    ".rDRRrRDR.",
    "rRDrRDrDRD",
    "rRDDRrRDRD",
    ".RDrRRrDD."
  ];

  const vase = [
    "..gGddGg..",
    ".Gg.gg.gG.",
    "..d.g..d..",
    "..WBBBBb..",
    "...WBBb...",
    "...WBgb...",
    "..WWBBBb..",
    ".WBBWBBBc.",
    ".WBBBgBBc.",
    ".BBbbgbBc.",
    "..bBBBBc..",
    "...cccc..."
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    const sway = Math.sin(f / N * Math.PI * 2);
    const dx = sway > 0.5 ? 1 : sway < -0.5 ? -1 : 0;

    vase.forEach((row, j) => {
      const ox = j < 2 ? dx : 0;
      for (let i = 0; i < row.length; i++) px(7 + ox + i, 9 + j, pal[row[i]]);
    });
    rose.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(7 + dx + i, 3 + j, pal[row[i]]);
    });

    // 水面の光とガラスのハイライト
    const wx = 9 + Math.floor(f / 6) % 6;
    px(wx, 15, "#ffffff");
    if (wx < 14) px(wx + 1, 15, "#d9f6ff");
    if (f % 18 < 9) px(10, 16, "#e6faff");
    else px(13, 17, "#d9f6ff");
    px(9, 12, "#ffffff");
    px(8, 17, "#ffffff");

    if (f % 18 < 6) px(9 + dx, 4, "#ffd6dc");
    if (f >= 8 && f <= 16) {
      const k = f - 8;
      dot(18, 5 - (k > 4 ? 1 : 0), k >= 2 && k <= 6 ? "#ffd6e0" : "#ff99a8");
    }
    if (f >= 24 && f <= 32) {
      dot(5, 6, f >= 26 && f <= 30 ? "#e6faff" : "#b3e8ff");
    }

    flush();
    return canvas;
  };
})();
return deco_glass_vase_rose_8bit;
},
function(){
const deco_candle_jar_8bit = (() => {
  const S = 24, N = 36;
  const K = "#2a1c26";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function map(x, y, rows, pal) {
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
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const pal = {
    W: "#fffdf5", B: "#b8e6ff", b: "#6da5c7",
    C: "#fff0bf", c: "#e6c385", s: "#c49658",
    L: "#fffaf0", l: "#cfb99b", G: "#5ea868",
    w: "#422626", Y: "#fff07a", O: "#ffa224", o: "#eb5e1c"
  };

  const jar = [
    "...BBccccccBB...",
    ".BWccYYYYYYccWB.",
    "BWCsCYYwwYYCsCWb",
    "BCssssssssssssCb",
    "bCCLLLLLLLLLLCCb",
    "bCcLlllGGlllLcCb",
    "bCcLlllGGlllLcCb",
    "bCcLLLLLLLLLLcCb",
    ".bcccsssssssccb.",
    "..bssssssssssb..",
    "...bbbbbbbbbb..."
  ];

  const flames = [
    ["..Y..", ".OYO.", ".OYO.", ".oYo.", "..w.."],
    ["...Y.", ".OYO.", ".OYO.", ".oYo.", "..w.."],
    [".Y...", ".OYO.", ".oYO.", ".oYo.", "..w.."]
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];

    map(4, 10, jar, pal);
    const wave = Math.sin(f / N * Math.PI * 2);
    const fl = f % 24 < 6 ? flames[0] : f % 24 < 12 ? flames[1] : f % 24 < 18 ? flames[0] : flames[2];
    const tall = wave >= -0.2 ? 1 : 0;
    map(9, 5 - tall, fl, pal);
    if (tall) { px(11, 9, "#eb5e1c"); px(11, 10, "#422626"); }
    if (wave > 0) {
      px(9, 11, "#fff6ad"); px(14, 11, "#fff6ad");
      px(10, 12, "#fff8c4"); px(13, 12, "#fff8c4");
    }

    const ring = (f % 18) / 18;
    const r = ring < 0.33 ? 4 : ring < 0.66 ? 5 : 6;
    const hc = ring < 0.66 ? "#ffe88a" : "#ffd26b";
    const pts = [
      [11 - r, 6], [12 + r, 6],
      [11 - r + 1, 3], [12 + r - 1, 3],
      [11, 6 - r + 1], [12, 6 - r + 1]
    ];
    for (const [px0, py0] of pts) {
      if (px0 >= 3 && px0 <= 20 && py0 >= 2 && py0 <= 9) dot(px0, py0, hc);
    }
    if (f % 12 < 6) {
      dot(7, 4, "#fff4b8");
      dot(16, 4, "#fff4b8");
    }

    flush();
    return canvas;
  };
})();
return deco_candle_jar_8bit;
},
function(){
const mat_wood_log_bundle_8bit = (() => {
  const S = 24, N = 36;
  const K = "#24151c";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function map(x, y, rows, pal) {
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
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const pal = {
    M: "#8f5432", B: "#6b3822", D: "#472219",
    C: "#f2cf94", c: "#cf9b60", r: "#996436",
    H: "#fae18a", h: "#c49435", k: "#24151c"
  };

  const logs = [
    "......CCCCMMMHMM..",
    ".....CcrrcMMHHhBM.",
    "....CcrCrcMMMHhBBM",
    "....CcrrcCMMMHhBBD",
    ".....CCCCMMMMhHDDD",
    "..CCCCkMMMMMMHHBMD",
    ".CcrrcKCCCCMMHHBBM",
    "CcrCrcKcrrcMMHhBBD",
    "CcrrcKCcrCrcMBhBBD",
    ".CCCCkCcrrcCMhBBBD",
    ".BBBDD.CCCCMMhDDD.",
    "..DDD..BBBBBDD...."
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];

    map(3, 6, logs, pal);
    const bob = Math.sin(f / N * Math.PI * 2) > 0.3 ? 1 : 0;
    px(15, 5, "#fae18a");
    px(16, 5, "#c49435");
    px(16, 6 + bob, "#fae18a");
    px(17, 6 + bob, "#c49435");

    const faces = [
      [[8, 7], [9, 8], [10, 7]],
      [[4, 12], [5, 13], [6, 12]],
      [[10, 13], [11, 14], [12, 13]]
    ];
    const fi = Math.floor(f / 12) % 3;
    const step = f % 12;
    if (step < 8) {
      for (const [x, y] of faces[fi]) px(x, y, step >= 2 && step <= 5 ? "#fff6d6" : "#f7dfa8");
    }
    if (f % 18 < 6) dot(6, 5, "#fff8dc");

    flush();
    return canvas;
  };
})();
return mat_wood_log_bundle_8bit;
},
function(){
const mat_stone_brick_stack_8bit = (() => {
  const S = 24, N = 36;
  const K = "#1b1c2e";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function map(x, y, rows, pal) {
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
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const pal = {
    W: "#e8eff8", L: "#b8c4d9", M: "#8290ab", S: "#5a6580", D: "#3b445e", K: "#1b1c2e"
  };

  const stack = [
    ".....WWWWWWWL.....",
    "....WLLLLLLLLD....",
    "....MMMMMMMMMD....",
    "....MLLMMMMMSD....",
    "....MSMMMMMSDD....",
    "....SSSSSSSSSD....",
    ".WWWKLLLLLLLLKWWL.",
    "WLLLKSSSSSSSSKLLLD",
    "MMMMMMMDKMMMMMMMMD",
    "MLLMMMSDKMLLMMMMMD",
    "MSMMMMSDKSMSMMMMSD",
    "MMMMSSSDKMMMMMSSSD",
    "SSSSSSSDKSSSSSSSS."
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];

    map(3, 6, stack, pal);
    // 左下と右下のブロック境界を引き締める
    for (let y = 12; y <= 18; y++) px(11, y, K);
    for (let x = 7; x <= 16; x++) px(x, 12, K);

    // 角を走る淡いハイライト
    const t = f % 36;
    if (t < 12) {
      const p = t;
      const sx = 7 + p;
      const sy = 6;
      if (sx >= 7 && sx <= 15) px(sx, sy, "#ffffff");
      if (sx >= 8 && sx <= 16) px(sx - 1, sy + 1, "#f2f8ff");
    } else if (t < 24) {
      const p = t - 12;
      if (p < 7) { px(3 + p, 12, "#ffffff"); px(3 + p, 13, "#e8f2ff"); }
      else { px(3 + (p - 7), 15, "#f2f8ff"); }
    } else {
      const p = t - 24;
      if (p < 7) { px(12 + p, 12, "#ffffff"); px(12 + p, 13, "#e8f2ff"); }
    }

    // 小さなきらり星
    if (t >= 2 && t <= 7) {
      const c = t >= 4 && t <= 5 ? "#ffffff" : "#d9ecff";
      dot(17, 5, c);
      if (t >= 4 && t <= 5) { dot(16, 5, c); dot(18, 5, c); dot(17, 4, c); dot(17, 6, c); }
    }
    if (t >= 26 && t <= 31) dot(20, 11, "#ffffff");

    flush();
    return canvas;
  };
})();
return mat_stone_brick_stack_8bit;
},
function(){
const mat_iron_ingot_bar_8bit = (() => {
  const S = 24, N = 36;
  const K = "#161b2b";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function map(x, y, rows, pal) {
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
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const pal = {
    W: "#f0f6fc", L: "#c6d6ea", M: "#8da1bc", C: "#5b6e8c",
    S: "#526380", D: "#34415c", R: "#263147"
  };

  // 台形に鋳造された鉄インゴット（角張った上面＋暗い側面斜面の明瞭な対比）
  const bar = [
    "...........WWWWWWW",
    ".........WWLLLLLRD",
    ".......WWLLCCMLRDD",
    ".....WWLLCCMLMRDDD",
    "...WWLLMMCLMLRDDDD",
    ".WWLLLLLLLLLRSSDDD",
    "RRRRRRRRRRRRSSSDDD",
    "SSSMMMMMMMMMSSSDDD",
    "DSSSSSMMMMMSSSDDD.",
    "DDSSSSSSSSSSDDDD..",
    "DDDDDDDDDDDDDDD...",
    ".RRRRRRRRRRRR....."
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];

    map(3, 6, bar, pal);
    const p = (f % 36) - 4;
    for (let y = 6; y <= 17; y++) {
      for (let x = 3; x <= 20; x++) {
        const col = g[y * S + x];
        if (!col || col === pal.R) continue;
        const d = (x - 3) + (y - 6) * 0.7;
        if (d >= p && d < p + 2.0) {
          g[y * S + x] = (col === pal.W || col === pal.L || col === pal.M) ? "#ffffff" : "#b8cee6";
        }
      }
    }

    if (f >= 16 && f <= 23) {
      const k = f - 16;
      const c = k >= 2 && k <= 5 ? "#ffffff" : "#cfe0f5";
      dot(18, 5, c);
      if (k >= 3 && k <= 4) { dot(17, 5, c); dot(19, 5, c); dot(18, 4, c); dot(18, 6, c); }
    }
    if (f >= 2 && f <= 6) dot(6, 10, "#ffffff");

    flush();
    return canvas;
  };
})();
return mat_iron_ingot_bar_8bit;
},
function(){
const mat_copper_ingot_bar_8bit = (() => {
  const S = 24, N = 36;
  const K = "#2b1414";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function map(x, y, rows, pal) {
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
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const pal = {
    H: "#ffe0b3", L: "#f59d5e", M: "#cc5f29",
    S: "#963b1a", D: "#5e2212", G: "#752a12", R: "#47180d"
  };

  // 台形に鋳造された銅インゴット（9046と対になる明瞭な3平面＋2本の鋳溝）
  const bar = [
    "HHHHHHH...........",
    "DRLLLLLHH.........",
    "DDRLLGLLLHH.......",
    "DDDRLLGLLLLHH.....",
    "DDDDRLLGLLLLLHH...",
    "DDDSSRLMLLLLLLLHH.",
    "DDDSSSRRRRRRRRRRRR",
    "DDDSSSMMMMMMMMMSSS",
    ".DDDSSSMMMMMSSSSSD",
    "..DDDDSSSSSSSSSSDD",
    "...DDDDDDDDDDDDDDD",
    ".....RRRRRRRRRRRR."
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];

    map(3, 6, bar, pal);
    const p = (f % 36) - 4;
    for (let y = 6; y <= 17; y++) {
      for (let x = 3; x <= 20; x++) {
        const col = g[y * S + x];
        if (!col || col === pal.R) continue;
        const d = (20 - x) + (y - 6) * 0.7;
        if (d >= p && d < p + 2.0) {
          g[y * S + x] = (col === pal.H || col === pal.L) ? "#fff7de" : "#ffcb8a";
        }
      }
    }

    if (f >= 12 && f <= 19) {
      const k = f - 12;
      const c = k >= 2 && k <= 5 ? "#fff7de" : "#ffcc88";
      dot(10, 5, c);
      if (k >= 3 && k <= 4) { dot(9, 5, c); dot(11, 5, c); dot(10, 4, c); dot(10, 6, c); }
    }
    if (f >= 24 && f <= 30) {
      dot(18, 12, f >= 26 && f <= 28 ? "#fff7de" : "#ffb570");
    }

    flush();
    return canvas;
  };
})();
return mat_copper_ingot_bar_8bit;
},
function(){
const mat_cotton_boll_8bit = (() => {
  const S = 24, N = 36;
  const K = "#291e2e";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function map(x, y, rows, pal) {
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
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const pal = {
    W: "#ffffff", C: "#e6eef8", S: "#b3c3de",
    b: "#a6673a", B: "#703f22", D: "#452416"
  };

  // 左右と上に3〜4個のふっくらした綿の房が割れた殻から溢れる造形
  const cotton = [
    "......WWWW......",
    ".....WWWWWC.....",
    "..WWWWWWWCCWWW..",
    ".WWWWCSWWCSWWWC.",
    "WWWWC.SWWWWSWWCS",
    "WWWCCS.WWWW.SWCS",
    "WWCCSS..CC..CSS.",
    ".SCCS...SS..SS.."
  ];

  const calyx = [
    "b...b..bB..b...b",
    "Bb.BbB.BB.BbB.bB",
    ".BBbBBbBBbBBbBB.",
    "..DDBBBBBBBBDD..",
    "....DDbBBbDD....",
    "......bBBD......",
    "......bBD.......",
    ".......BD......."
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    const sway = Math.sin(f / N * Math.PI * 2);
    const dx = sway > 0.55 ? 1 : sway < -0.55 ? -1 : 0;

    // 割れて左右に広がる茶色の殻と細い茎
    map(4, 12, calyx, pal);
    // 3つにモコモコ分かれた真っ白な綿の塊（上房が小さく揺れる）
    cotton.forEach((row, j) => {
      const ox = j < 4 ? dx : 0;
      for (let i = 0; i < row.length; i++) px(4 + ox + i, 5 + j, pal[row[i]]);
    });
    // 殻の裂け目から少しだけ覗く綿の内影
    px(7, 12, "#e6eef8"); px(8, 12, "#ffffff");
    px(11, 12, "#e6eef8"); px(12, 12, "#ffffff");
    px(15, 12, "#e6eef8");

    // そよ風に舞う小さな綿毛粒
    const m = f % 36;
    if (m < 14) {
      const fx = 19 + (m > 7 ? 1 : 0);
      const fy = 10 - Math.floor(m / 3);
      if (fy >= 3 && fx <= 21) dot(fx, fy, m < 10 ? "#ffffff" : "#dce6f5");
    }
    if (m >= 18 && m < 30) {
      const k = m - 18;
      dot(3, 8 - Math.floor(k / 4), "#ffffff");
    }

    flush();
    return canvas;
  };
})();
return mat_cotton_boll_8bit;
},
function(){
const mat_leather_roll_8bit = (() => {
  const S = 24, N = 36;
  const K = "#24151c";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function map(x, y, rows, pal) {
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
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const pal = {
    H: "#f5c287", L: "#d98f52", M: "#a85c2d", D: "#6e3419",
    s: "#3e1b10", T: "#4f2518", t: "#804224", G: "#ffd25c"
  };

  // まっすぐ巻かれた円筒形の革ロール＋渦巻き断面＋バックル付き紐帯
  const roll = [
    "...HHLLLL.........",
    ".HHLLLLLLLL.......",
    "HHLLLLLLtTLLH.....",
    "HLLLLLLtTLLLLHH...",
    "LMMMMMtTGGLLsLLH..",
    "DMMMMMtTGLsLssLM..",
    ".DDMMMtTTLsLssLM..",
    "..DDMMtTsLssMsLM..",
    "...DDMMMsLssssLM..",
    "....DDMMLsLLLLMD..",
    ".....DDMMLLLLMD...",
    ".......DDDMMDD...."
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];

    map(3, 6, roll, pal);
    // 右端の渦巻き断面の輪郭を引き締め
    px(15, 11, "#3e1b10");
    px(16, 12, "#3e1b10");
    px(15, 13, "#3e1b10");
    px(14, 12, "#3e1b10");
    px(15, 12, "#d98f52");

    // 紐の結び端が小さく揺れる
    const sw = Math.sin(f / N * Math.PI * 2);
    const ox = sw > 0.45 ? 1 : sw < -0.45 ? -1 : 0;
    px(11, 7, "#4f2518");
    px(12 + ox, 6, "#804224");
    px(13 + ox, 6, "#4f2518");
    px(9, 14, "#4f2518");
    px(8 + (sw > 0.3 ? 1 : 0), 15, "#804224");

    // 革の艶を斜めに走らせる
    const sh = Math.floor(f / 3) % 10;
    const gx = 4 + sh;
    const gy = 7 + Math.floor(sh * 0.2);
    if (gx <= 10 && gy <= 9 && g[gy * S + gx]) px(gx, gy, "#ffe5bf");
    if (f % 18 < 6) {
      px(11, 10, "#fff5bd");
      dot(11, 9, "#ffe880");
    }

    flush();
    return canvas;
  };
})();
return mat_leather_roll_8bit;
},
function(){
const mat_glass_bottle_empty_8bit = (() => {
  const S = 24, N = 36;
  const K = "#1b263b";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function map(x, y, rows, pal) {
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
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const pal = {
    T: "#e0a96d", t: "#a86e3b", d: "#6e4122",
    W: "#ffffff", C: "#d9f4ff", B: "#99d6f5", b: "#5da2cf", D: "#396c99"
  };

  const bottle = [
    "....TTtt....",
    "....TTtd....",
    "...WCCCBD...",
    "...bBBBbD...",
    "....CBbD....",
    "....CBbD....",
    "...WCBBbD...",
    "..WCCBBBbD..",
    ".WCCBBBBbbD.",
    ".WCWWBBBBbD.",
    ".WCWBBBBbbD.",
    ".CBBBBBBbDD.",
    ".BBbbbbbbDD.",
    "..BBbbbbDD..",
    "...bbDDDD...",
    "....DDDD...."
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];

    map(6, 4, bottle, pal);
    // ガラス曲面を流れる白い反射光
    const p = (f % 36) - 4;
    for (let y = 10; y <= 18; y++) {
      for (let x = 7; x <= 16; x++) {
        const col = g[y * S + x];
        if (!col) continue;
        const d = (x - 7) + (y - 10) * 0.7;
        if (d >= p && d < p + 1.9) {
          g[y * S + x] = (col === pal.b || col === pal.D) ? "#b8eaff" : "#ffffff";
        }
      }
    }
    // 瓶口の上端きらめき
    if (f >= 6 && f <= 14) {
      const k = f - 6;
      const c = k >= 2 && k <= 6 ? "#ffffff" : "#cceeff";
      dot(16, 9, c);
      if (k >= 3 && k <= 5) { dot(15, 9, c); dot(17, 9, c); dot(16, 8, c); dot(16, 10, c); }
    }
    if (f >= 22 && f <= 28) dot(6, 12, "#ffffff");

    flush();
    return canvas;
  };
})();
return mat_glass_bottle_empty_8bit;
}
]);
