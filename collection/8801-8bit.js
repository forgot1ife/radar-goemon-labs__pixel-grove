window.pixelBatch("8801-8bit",[
function(){
const food_salmon_onigiri_8bit = (() => {
  // 鮭のおにぎり　12fps・48コマ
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
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      const p = (k - Math.floor(f / 2) + seed * 3 + N) % 6;
      if (p >= 4) continue;
      const dx = Math.floor((k + 1) / 3) - (Math.sin(k * 0.9 - f * Math.PI / 12 + seed * 2) > 0.45 ? 1 : 0);
      dot(x + dx, y - k, p === 0 ? "#b8b0d1" : "#7e749e");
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
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const body = [
    "......pPpp.......",
    ".....pFHPfp......",
    "....pSFfPsdp.....",
    "...WwpFFfpdsr....",
    "...WWWdsddrrsr...",
    "..WWWWWrrrWrrsr..",
    "..WWwWWrrrWWrsr..",
    ".WWnNNNNNNNNNrsr.",
    ".WrnNmNNNNNnnrsr.",
    ".WrnNMMMMMNnnrsr.",
    "WWwnNNNNNNNnnrwr.",
    "WWwnNmmNNNnnnrrs.",
    ".WWnnNNNNNnnnrs.."
  ];
  const pal = {
    W: "#fffdf7", w: "#f2ece0", r: "#d6cdc0", s: "#b5aba0",
    P: "#ffd8c0", p: "#ffa07a", H: "#ffbc9e", F: "#f06848", f: "#cf422e", d: "#91261e",
    n: "#3d5e4d", N: "#253b31", M: "#16261f", m: "#537a65"
  };

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    art(3, 7, body, pal);

    // 海苔を斜めに走るつややかな光沢
    const sh = (f % 24) - 4;
    for (let j = 0; j < 6; j++) {
      const sx = 6 + sh - j;
      if (sx >= 6 && sx <= 15 && j >= 0 && j < 6) {
        const py = 14 + j;
        if (g[py * S + sx] === "#253b31" || g[py * S + sx] === "#16261f") {
          px(sx, py, j === 0 ? "#8eb89e" : "#5e8770");
        }
      }
    }

    // 頂点の焼き鮭がきらりと光る
    const tw = f % 24;
    if (tw >= 6 && tw <= 9) px(10, 8, "#ffffff");
    if (tw >= 7 && tw <= 8) { px(9, 8, "#ffe4cf"); px(11, 8, "#ffe4cf"); }

    steam(6, 6, 4, f, 0);
    steam(15, 6, 4, f, 2);
    flush();
    return canvas;
  };
})();
return food_salmon_onigiri_8bit;
},
function(){
const food_tuna_mayo_onigiri_8bit = (() => {
  // ツナマヨおにぎり　12fps・48コマ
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
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      const p = (k - Math.floor(f / 2) + seed * 3 + N) % 6;
      if (p >= 4) continue;
      const dx = Math.floor((k + 1) / 3) - (Math.sin(k * 0.9 - f * Math.PI / 12 + seed * 2) > 0.45 ? 1 : 0);
      dot(x + dx, y - k, p === 0 ? "#b8b0d1" : "#7e749e");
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
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const baseBody = [
    "...WW.......rr...",
    "..WWnnNNNNNnnrr..",
    "..WnnNNNNNNNnnr..",
    ".WWnNMMNNNNNNnnr.",
    ".WrnNNNNNNNNNnnr.",
    "WWwnNNNNNNNNNnrwr",
    "WWwnNmmNNNNNNnrrs",
    "WWwnNNNNNNNNNnrrs",
    ".WWnnNNNNNNNNnrs.",
    "..nnNNNNNNNNnns.."
  ];
  const mayoIdle = [
    "...HHH...",
    "..HMTMM..",
    ".HMTgMTm.",
    ".mTTmTTm.",
    ".dmmTmmdd",
    "..ddddd.."
  ];
  const mayoBounce = [
    "....H....",
    "..HHMMM..",
    ".HMTgMTM.",
    ".mTTmTTm.",
    ".dmmTmmdd",
    "..ddddd.."
  ];
  const pal = {
    W: "#fffef8", w: "#ece4d6", r: "#cfc6b8", s: "#ada498",
    N: "#1e2733", M: "#121821", n: "#38495c", m: "#536980"
  };
  const mayoPal = {
    H: "#ffffff", M: "#f7eed8", m: "#e6dac0", d: "#bfa989", T: "#d99370", g: "#4da644"
  };

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    art(3, 10, baseBody, pal);

    // ツナマヨがぷるんと弾む
    const phase = Math.sin(f * Math.PI / 12);
    const bounce = phase > 0.65;
    art(7, bounce ? 6 : 7, bounce ? mayoBounce : mayoIdle, mayoPal);

    // マヨのつやがきらりと移動
    const gl = f % 24;
    if (gl >= 4 && gl <= 7) px(9, bounce ? 7 : 8, "#ffffff");
    if (gl >= 14 && gl <= 17) px(13, 8, "#fffef0");

    // 黒海苔のさりげない艶シマー
    const sh = (f % 24) - 5;
    for (let j = 0; j < 6; j++) {
      const sx = 6 + sh - j;
      const py = 13 + j;
      if (sx >= 6 && sx <= 16 && (g[py * S + sx] === "#1e2733" || g[py * S + sx] === "#121821")) {
        px(sx, py, "#4f657d");
      }
    }

    steam(6, 7, 4, f, 0);
    steam(16, 8, 5, f, 1);
    flush();
    return canvas;
  };
})();
return food_tuna_mayo_onigiri_8bit;
},
function(){
const food_fried_karaage_8bit = (() => {
  // 鶏のから揚げ　12fps・48コマ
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
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      const p = (k - Math.floor(f / 2) + seed * 3 + N) % 6;
      if (p >= 4) continue;
      const dx = Math.floor((k + 1) / 3) - (Math.sin(k * 0.9 - f * Math.PI / 12 + seed * 2) > 0.45 ? 1 : 0);
      dot(x + dx, y - k, p === 0 ? "#b8b0d1" : "#7e749e");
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
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const top = [
    "....gG..bFFb.bFFb",
    "..ggGGgbHFHbbHFHb",
    ".gGGggbFFHFbFFHFb",
    ".gGggbbddFbbddfFb",
    ".gGgbfHHFfbFFbYL.",
    "WWwpfHFHFfbffLYYM",
    "WPwpbFFFFfbpLYlYM",
    "WWppbbddbbppPMMPW",
    ".Wppppppppppppp..",
    "..ppaaaaaaaaapp..",
    "...aaaaaaaaaaa..."
  ];
  const topPal = {
    W: "#ffffff", w: "#e2e8f0", p: "#b8c7d9", a: "#7b8fa8", b: "#5c2710",
    d: "#8c4116", f: "#c96d22", F: "#f0a038", H: "#ffd466",
    g: "#2e6e30", G: "#74c950",
    L: "#fff9cc", Y: "#ffd43c", l: "#ffffff", M: "#c98810", P: "#315491"
  };

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    art(3, 9, top, topPal);
    // 藍色の小皿アクセント
    px(17, 16, "#315491");

    // 揚げたて衣のきらめきが3個を順番に移動
    const phase = Math.floor(f / 8) % 3;
    if (phase === 0) px(12, 10, "#fff8d6");
    else if (phase === 1) px(17, 10, "#fff8d6");
    else px(9, 13, "#fff8d6");

    // レモンの雫がきらりと光って揺れる
    const lp = f % 24;
    if (lp >= 6 && lp <= 11) px(16, 15, "#ffffff");
    if (lp >= 10 && lp <= 14) dot(17, 16, lp < 12 ? "#ffffff" : "#d8f4ff");

    steam(9, 8, 4, f, 0);
    steam(14, 7, 5, f, 1);
    flush();
    return canvas;
  };
})();
return food_fried_karaage_8bit;
},
function(){
const food_ginger_pork_8bit = (() => {
  // 豚の生姜焼き　12fps・48コマ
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
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      const p = (k - Math.floor(f / 2) + seed * 3 + N) % 6;
      if (p >= 4) continue;
      const dx = Math.floor((k + 1) / 3) - (Math.sin(k * 0.9 - f * Math.PI / 12 + seed * 2) > 0.45 ? 1 : 0);
      dot(x + dx, y - k, p === 0 ? "#b8b0d1" : "#7e749e");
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
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const bodyPal = {
    W: "#ffffff", p: "#d4dfe9", a: "#96a6ba",
    g: "#2e6b2c", G: "#74c74e",
    t: "#ff806b", T: "#e83f38", h: "#ffece8", x: "#9c1b24",
    c: "#42170e", P: "#fae3c8", R: "#d96c2c", r: "#993d18", s: "#f09c46"
  };
  const rows = [
    "...gGg...ccPPPcc.",
    "..gGGgg.cPPRsRrc.",
    ".gGGgGggcPRRrrrc.",
    ".gGgGgg.crrccPPPc",
    ".GgTtTxccPRRsRrc.",
    "WWthTTxccRRrrrcWW",
    "WWpxxxccpPRsRrcpW",
    ".Wpppppccrrrcppp.",
    "..ppaaaaaaaaapp..",
    "...aaaaaaaaaaa..."
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    art(3, 10, rows, bodyPal);

    // 照り焼き豚ロースの艶が斜めにきらめく
    const sw = (f % 24) - 4;
    for (let j = 0; j < 6; j++) {
      const sx = 11 + sw - j;
      const py = 11 + j;
      if (sx >= 11 && sx <= 18 && g[py * S + sx] === "#d96c2c") {
        px(sx, py, j % 2 === 0 ? "#ffe89e" : "#ffbe5c");
      }
    }

    // プチトマトの表面がふっと光る
    const tw = f % 24;
    if (tw >= 10 && tw <= 13) px(7, 15, "#ffffff");

    steam(10, 9, 4, f, 0);
    steam(15, 8, 5, f, 1);
    flush();
    return canvas;
  };
})();
return food_ginger_pork_8bit;
},
function(){
const food_pork_miso_soup_8bit = (() => {
  // 具だくさん豚汁　12fps・48コマ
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
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      const p = (k - Math.floor(f / 2) + seed * 3 + N) % 6;
      if (p >= 4) continue;
      const dx = Math.round(Math.sin(k * 1.1 - f * Math.PI / 12 + seed * 1.8) * 0.7);
      dot(x + dx, y - k, p === 0 ? "#b8b0d1" : "#7e749e");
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
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const bowl = [
    "...RRRRRRRRRR...",
    ".RRbDOObbPPbRRR.",
    "RRbDDObbbPPPbbRR",
    "RRrbbBBbbDDbbrRR",
    ".rRrrrrrrrrrrRr.",
    "LllLLLLLLLLLLddL",
    "LllGGGGGGGGGGddL",
    ".LllLLLLLLLLddL.",
    ".LLllLLLLLLddLL.",
    "..LLLddddddLLL..",
    "...LLLLLLLLLL...",
    "....LLddddLL...."
  ];
  const pal = {
    R: "#e0483e", r: "#a11e26",
    b: "#7d4c26", B: "#b8804a",
    D: "#fff5e0", O: "#f27824", P: "#e09a88",
    L: "#231729", l: "#5e4769", d: "#140c17", G: "#dba03d"
  };

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    art(4, 8, bowl, pal);

    // 浮かぶ青ねぎリングがゆらゆら揺れる
    const b1 = Math.sin(f * Math.PI / 12) > 0.35 ? 1 : 0;
    const b2 = Math.sin(f * Math.PI / 12 + 2.2) > 0.35 ? 1 : 0;
    px(8, 10 + b1, "#7fe068"); px(9, 10 + b1, "#3b8f38");
    px(14, 10 + b2, "#7fe068"); px(15, 10 + b2, "#3b8f38");
    px(11, 11 + (b1 ^ b2), "#7fe068");

    // 表面に浮かぶ油玉がほのかに光る
    const op = f % 24;
    px(6, 10, op < 10 ? "#fff4d4" : "#d9a966");
    px(12, 9, op >= 10 && op < 20 ? "#fff4d4" : "#d9a966");

    // 湯気3本（端に触れないよう高さ調整）
    steam(7, 7, 4, f, 0);
    steam(11, 6, 4, f, 1);
    steam(16, 7, 4, f, 2);
    flush();
    return canvas;
  };
})();
return food_pork_miso_soup_8bit;
},
function(){
const food_chicken_nanban_8bit = (() => {
  // チキン南蛮　12fps・48コマ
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
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      const p = (k - Math.floor(f / 2) + seed * 3 + N) % 6;
      if (p >= 4) continue;
      const dx = Math.floor((k + 1) / 3) - (Math.sin(k * 0.9 - f * Math.PI / 12 + seed * 2) > 0.45 ? 1 : 0);
      dot(x + dx, y - k, p === 0 ? "#b8b0d1" : "#7e749e");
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
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const rows = [
    "...gGG..TTTgTT...",
    "..gGggTTTTHTeTTg.",
    ".gGGgTTTeTTmTmTGg",
    ".gGgbbTHmTmbmmTgb",
    ".GGbbfbmmfbFfmbGb",
    "WWwbFFffbFFffbFwW",
    "WtWbfFFfbFFFffbWW",
    "WtppbfFFFFfbfppWW",
    ".Wpppppppppppppp.",
    "..ppaaaaaaaaapp..",
    "...aaaaaaaaaaa..."
  ];
  const pal = {
    W: "#ffffff", w: "#e2e8f0", p: "#c4d2e0", a: "#8a9cb3", t: "#4a8272",
    g: "#2d6b2c", G: "#78c952",
    b: "#542410", f: "#b85e1e", F: "#f09e38",
    T: "#f5f0e6", H: "#ffffff", m: "#d9cfbe", e: "#ffd44d"
  };

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    art(3, 9, rows, pal);
    // 刻みパセリをちょこんと添える
    px(10, 10, "#3b993a"); px(14, 11, "#3b993a"); px(12, 12, "#6fd158");

    // タルタルソースがとろりと艶めく
    const gl = (f % 24) - 4;
    if (gl >= 0 && gl < 8) {
      const gx = 8 + gl;
      if (g[10 * S + gx] === "#f5f0e6" || g[10 * S + gx] === "#ffffff") px(gx, 10, "#ffffff");
      if (g[11 * S + gx] === "#f5f0e6") px(gx, 11, "#fffef5");
    }
    const drip = f % 24;
    if (drip >= 8 && drip <= 14) px(11, 13, "#ffffff");
    if (drip >= 12 && drip <= 16) px(11, 14, "#f5f0e6");

    steam(8, 8, 4, f, 0);
    steam(14, 7, 5, f, 1);
    flush();
    return canvas;
  };
})();
return food_chicken_nanban_8bit;
},
function(){
const food_mackerel_miso_8bit = (() => {
  // サバの味噌煮　12fps・48コマ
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
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      const p = (k - Math.floor(f / 2) + seed * 3 + N) % 6;
      if (p >= 4) continue;
      const dx = Math.floor((k + 1) / 3) - (Math.sin(k * 0.9 - f * Math.PI / 12 + seed * 2) > 0.45 ? 1 : 0);
      dot(x + dx, y - k, p === 0 ? "#b8b0d1" : "#7e749e");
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
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const rows = [
    ".....WwyyWw......",
    "...sSSkSWSkSSs...",
    "..SSkSSkSSkSSkS..",
    ".sSSkSSkSSkSSsSs.",
    ".mFFcCCcCCcFFmm..",
    "dMMmcCCcCCcMMmMMd",
    "dDMMmmMMMMmmMMMDd",
    "DDdDMMMMMMMMMDdDD",
    ".DDddDDDDDDDddDD.",
    "..DDDDdddddDDDD.."
  ];
  const pal = {
    W: "#ffffff", w: "#e2ebf2", y: "#ffe07d",
    S: "#8daac4", s: "#577591", k: "#223242",
    C: "#e8ba8a", c: "#ba7f52", F: "#542210",
    M: "#8f3c18", m: "#c96a2a",
    D: "#304863", d: "#5b7d9e"
  };

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    art(3, 10, rows, pal);

    // 飴色の味噌だれと銀皮がつややかに光る
    const p = f % 24;
    if (p >= 2 && p <= 7) px(6 + (p - 2), 15, "#ffbd73");
    if (p >= 12 && p <= 17) px(7 + (p - 12), 11, "#dcecf7");
    if (p >= 6 && p <= 9) px(15, 15, "#ffca80");

    // 針生姜のささやかな光
    if (p >= 14 && p <= 18) px(10, 10, "#fff8cf");

    steam(8, 8, 4, f, 0);
    steam(14, 7, 5, f, 1);
    flush();
    return canvas;
  };
})();
return food_mackerel_miso_8bit;
},
function(){
const food_fried_horse_mackerel_8bit = (() => {
  // アジフライ　12fps・48コマ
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
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      const p = (k - Math.floor(f / 2) + seed * 3 + N) % 6;
      if (p >= 4) continue;
      const dx = Math.floor((k + 1) / 3) - (Math.sin(k * 0.9 - f * Math.PI / 12 + seed * 2) > 0.45 ? 1 : 0);
      dot(x + dx, y - k, p === 0 ? "#b8b0d1" : "#7e749e");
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
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const rows = [
    "...gGG........TT.",
    "..gGggG...fFFtTt.",
    ".gGGgGg.fHFHFbt..",
    ".gGgfffHFHFHFbtT.",
    ".ggfHFHFHFHffbt..",
    "WWbfFFFFFffbDccDW",
    "WWpbffffffbDcSScW",
    "WWpbbddddbbpDccDW",
    ".WppppppppppDDDD.",
    "..ppaaaaaaaaapp..",
    "...aaaaaaaaaaa..."
  ];
  const pal = {
    W: "#ffffff", p: "#d4dfe9", a: "#94a6ba",
    g: "#2e6b2c", G: "#78c952",
    b: "#592a10", d: "#8c461a", f: "#c97422", F: "#eb9e34", H: "#ffd66b",
    t: "#5c3626", T: "#9e6644",
    D: "#b3a3b0", c: "#786675", S: "#471e16"
  };

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    art(3, 9, rows, pal);

    // 揚げたてパン粉衣のきらめき
    const ph = Math.floor(f / 6) % 4;
    if (ph === 0) px(10, 12, "#fff5bd");
    else if (ph === 1) px(13, 11, "#fff5bd");
    else if (ph === 2) px(8, 13, "#fff5bd");
    else px(12, 13, "#fff5bd");

    // ソース小皿のツヤが一瞬光る
    const sp = f % 24;
    if (sp >= 8 && sp <= 13) px(16, 15, "#c98570");

    steam(9, 8, 4, f, 0);
    steam(13, 7, 5, f, 1);
    flush();
    return canvas;
  };
})();
return food_fried_horse_mackerel_8bit;
},
function(){
const food_peperoncino_8bit = (() => {
  // ペペロンチーノ　12fps・48コマ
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
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      const p = (k - Math.floor(f / 2) + seed * 3 + N) % 6;
      if (p >= 4) continue;
      const dx = Math.floor((k + 1) / 3) - (Math.sin(k * 0.9 - f * Math.PI / 12 + seed * 2) > 0.45 ? 1 : 0);
      dot(x + dx, y - k, p === 0 ? "#b8b0d1" : "#7e749e");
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
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const rows = [
    ".....mYYgGGm.....",
    "...mYYPPmRRYYm...",
    "..YYmYYYgRmmYYm..",
    ".mYYgRYYPPmRYYYm.",
    "WWmYYmYYYmmYYmmWW",
    "WwooommYYmYYooowW",
    "WWpWWooooooooWWpW",
    ".Wpppppppppppppp.",
    "..ppaaaaaaaaapp..",
    "...aaaaaaaaaaa..."
  ];
  const pal = {
    W: "#ffffff", w: "#e2ebf2", p: "#c4d2e0", a: "#8e9eb3", o: "#c99628",
    Y: "#f7d458", m: "#a8761c",
    P: "#fff0b5",
    R: "#eb342a",
    g: "#2c7832", G: "#78d158"
  };

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    art(3, 10, rows, pal);
    // 唐辛子の立体ドットとにんにく縁のきつね色
    px(11, 11, "#9c141a"); px(8, 13, "#9c141a"); px(15, 13, "#ff967d");
    px(10, 11, "#ba7a2e"); px(12, 13, "#ba7a2e");

    // オリーブ油の艶が麺の上を流れるように光る
    const sh = (f % 24) - 4;
    for (let i = 0; i < 4; i++) {
      const sx = 6 + sh + i;
      const sy = 11 + (i % 3);
      if (sx >= 5 && sx <= 17 && g[sy * S + sx] === "#f7d458") {
        px(sx, sy, "#fff5b8");
      }
    }
    const tw = f % 24;
    if (tw >= 10 && tw <= 14) px(12, 11, "#ffffff");

    steam(8, 8, 4, f, 0);
    steam(14, 7, 5, f, 1);
    flush();
    return canvas;
  };
})();
return food_peperoncino_8bit;
},
function(){
const food_bolognese_pasta_8bit = (() => {
  // ボロネーゼ　12fps・48コマ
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
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      const p = (k - Math.floor(f / 2) + seed * 3 + N) % 6;
      if (p >= 4) continue;
      const dx = Math.floor((k + 1) / 3) - (Math.sin(k * 0.9 - f * Math.PI / 12 + seed * 2) > 0.45 ? 1 : 0);
      dot(x + dx, y - k, p === 0 ? "#b8b0d1" : "#7e749e");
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
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const rows = [
    "....mRRCCRRR.....",
    "...mRssRCRssRm...",
    "..YYmRRRRRRRmYY..",
    ".mYYmsRCRsRRmYYm.",
    "WWmYYmsssssmYYmWW",
    "WtYYYmYmYmYmYYYtW",
    "WWpWWpppppppWWpWW",
    ".Wpppppppppppppp.",
    "..ppaaaaaaaaapp..",
    "...aaaaaaaaaaa..."
  ];
  const pal = {
    W: "#fffaf0", p: "#dfd6c7", a: "#a3988a", t: "#b56a38",
    Y: "#f0c869", m: "#a87928",
    R: "#c43f26", s: "#7d2118", C: "#fff6d6"
  };

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    art(3, 10, rows, pal);

    // 頂上のバジル葉がふわりと左右に揺れる
    const sway = Math.round(Math.sin(f * Math.PI / 24) * 0.8);
    px(10 + sway, 9, "#78d158"); px(11 + sway, 9, "#3d943c");
    px(12 + sway, 9, "#1f5e28"); px(11 + sway, 8, "#94e078");
    px(13 + sway, 8, "#4aa844");

    // 濃厚ミートソースの照りがきらり
    const sp = f % 24;
    if (sp >= 4 && sp <= 8) px(9, 11, "#ff9e78");
    if (sp >= 14 && sp <= 18) px(13, 12, "#ff9e78");

    steam(7, 8, 4, f, 0);
    steam(16, 7, 5, f, 1);
    flush();
    return canvas;
  };
})();
return food_bolognese_pasta_8bit;
}
]);
