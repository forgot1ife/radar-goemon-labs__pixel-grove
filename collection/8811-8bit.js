window.pixelBatch("8811-8bit",[
function(){
const food_shrimp_gratin_8bit = (() => {
  // えびグラタン　12fps・48コマ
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
    "...WWWWWWWWWWW...",
    "..WcCCbCCCbCCCc..",
    ".WcbSSrCgCRrSCcW.",
    "WwcCrrSCgCRRrSCwW",
    "WwcCbCCmMmCCbCcww",
    ".WWcCbbCCCbbCcWW.",
    "..WpWpWpWpWpWpW..",
    "..WpWpWpWpWpWpW..",
    "...apapapapapa...",
    "....aaaaaaaaa...."
  ];
  const pal = {
    W: "#ffffff", w: "#dce6f0", p: "#c4d2e0", a: "#8e9eb3",
    c: "#a35118", C: "#eda334", b: "#6e2e10",
    R: "#f06444", r: "#c43424", S: "#ffb59c",
    m: "#f5e6bf", M: "#b58e4c", g: "#42993a"
  };

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    art(3, 10, rows, pal);

    // 焼きチーズがぐつぐつ泡立ちはじける
    const b1 = f % 16;
    if (b1 < 5) px(10, 11, "#fff5b8");
    else if (b1 < 9) { px(10, 11, "#ffffff"); px(10, 10, "#fff5b8"); }
    else if (b1 < 12) px(10, 10, "#ffd56b");

    const b2 = (f + 8) % 16;
    if (b2 < 5) px(13, 12, "#fff5b8");
    else if (b2 < 9) { px(13, 12, "#ffffff"); px(13, 11, "#ffd56b"); }

    // プリプリえびの艶が一瞬光る
    const tw = f % 24;
    if (tw >= 4 && tw <= 8) px(8, 12, "#ffffff");
    if (tw >= 14 && tw <= 18) px(14, 12, "#ffffff");

    steam(8, 8, 4, f, 0);
    steam(14, 7, 5, f, 1);
    flush();
    return canvas;
  };
})();
return food_shrimp_gratin_8bit;
},
function(){
const food_beef_stew_8bit = (() => {
  // ビーフシチュー　12fps・48コマ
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
    "...EEEEEEEEEEE...",
    "..EsBBsOOsGGsEE..",
    ".EsbBBSWWsgGBBsE.",
    "PPesOsSWWSsBBsePP",
    "pPesPPsWWsssPsepP",
    "..EPpPPPPPPPdPE..",
    "..EPpPPPPPPPdPE..",
    "..EPpPPPPPPPdPE..",
    "...EPPPPPPddPE...",
    "....PPdddddPP...."
  ];
  const pal = {
    E: "#e3d6c8", e: "#a39182",
    s: "#471e15", S: "#6e3120",
    B: "#7a3b26", b: "#381610",
    O: "#f27e2c",
    G: "#5cb34d", g: "#26612d",
    W: "#fffaf0",
    P: "#a83340", p: "#eb8280", d: "#5e1824"
  };

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    art(3, 10, rows, pal);
    // じゃがいも片と生クリーム渦仕上げ
    px(10, 13, "#edd08c"); px(9, 13, "#fffaf0"); px(11, 12, "#fffaf0"); px(12, 12, "#fffaf0");

    // 濃厚ソースがことこと泡立つ
    const b1 = f % 16;
    if (b1 < 6) px(13, 13, "#b86b42");
    else if (b1 < 10) { px(13, 13, "#ffe4bd"); px(13, 12, "#c98552"); }
    const b2 = (f + 8) % 16;
    if (b2 < 6) px(7, 13, "#c47448");
    else if (b2 < 10) px(7, 13, "#ffe4bd");

    // ホーロー鍋の白いツヤが一瞬きらり
    const gp = f % 24;
    if (gp >= 4 && gp <= 9) px(6, 16, "#ffd6d6");

    steam(8, 8, 4, f, 0);
    steam(14, 7, 5, f, 1);
    flush();
    return canvas;
  };
})();
return food_beef_stew_8bit;
},
function(){
const food_minestrone_8bit = (() => {
  // ミネストローネ　12fps・48コマ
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
    "..............uU.",
    ".............uUu.",
    "............uUu..",
    "...WWWWWWWWWuu...",
    "..WrRROrrGGrrW...",
    ".WrrBBrrrYYrrRW..",
    ".WrRrrBBrrOrrrW..",
    ".WWwrrrrrrrrwWW..",
    ".WTttttttttttTW..",
    ".WWwwwwwwwwaaaW..",
    "..WWwwwwwwaaaW...",
    "...WWaaaaaaWW....",
    "....wwwaawww....."
  ];
  const pal = {
    W: "#ffffff", w: "#d6e0eb", a: "#94a6ba",
    T: "#b0472c", t: "#db6b48",
    r: "#cc3422", R: "#f2683e",
    O: "#ff9933", B: "#fff8e8", G: "#6ed158", Y: "#f2d675",
    u: "#7d4b2b", U: "#cf935c"
  };

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    art(3, 7, rows, pal);

    // 具材がスープの上でふわりと揺れる
    const sw1 = Math.sin(f * Math.PI / 12) > 0.45 ? 1 : 0;
    const sw2 = Math.sin(f * Math.PI / 12 + 2.4) > 0.45 ? 1 : 0;
    px(11 + sw1, 11, "#6ed158");
    px(8, 12 + sw2, "#fff8e8");
    px(13 - sw1, 12, "#ff9933");

    // トマトスープのきらめき
    const sp = f % 24;
    if (sp >= 5 && sp <= 10) px(7, 13, "#ffbfa0");
    if (sp >= 14 && sp <= 19) px(14, 13, "#ffbfa0");

    steam(7, 8, 4, f, 0);
    steam(11, 7, 5, f, 1);
    flush();
    return canvas;
  };
})();
return food_minestrone_8bit;
},
function(){
const food_anpan_sesame_8bit = (() => {
  // つぶあんぱん　12fps・48コマ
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

  const bunNormal = [
    ".....BBBBBBB.....",
    "...BBHHBBBBBBB...",
    "..BHHBaasaaBBbB..",
    ".BHBBsaaasaaBBbB.",
    ".BBBBaasaasBBBbB.",
    "BBBBBbaaaabBBBbBB",
    "BBBBBbbbbBBBBbbBB",
    "bBBBBBBBBBBBBbddb",
    "ddDDDDDDDDDDDdddd",
    ".ddDDdddddddDDdd.",
    "...ddddddddddd..."
  ];
  const bunPuff = [
    ".....HHHHHHH.....",
    "...BBHHBBBBBBB...",
    "..BHHBaasaaBBbB..",
    ".BHBBsaaasaaBBbB.",
    ".BBBBaasaasBBBbB.",
    "BBBBBbaaaabBBBbBB",
    "BBBBBbbbbBBBBbbBB",
    "BBBBBBBBBBBBBbddB",
    "ddDDDDDDDDDDDdddd",
    ".ddDDdddddddDDdd.",
    "...ddddddddddd..."
  ];
  const pal = {
    H: "#ffe8a3", B: "#e09234", b: "#b05e1e",
    a: "#5e2230", s: "#1e1626",
    D: "#f2ca82", d: "#c99248"
  };

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    // ふっくら呼吸するように1px上下に弾む
    const puff = Math.sin(f * Math.PI / 12) > 0.65;
    art(3, puff ? 8 : 9, puff ? bunPuff : bunNormal, pal);

    // 焼きたてツヤがきらめく
    const gp = f % 24;
    if (gp >= 4 && gp <= 9) px(6, puff ? 10 : 11, "#ffffff");
    if (gp >= 14 && gp <= 18) px(11, puff ? 9 : 10, "#fff5d6");

    // パンくずを可愛く添える
    dot(19, 19, "#c99248"); dot(4, 19, "#e09234");

    steam(8, 7, 4, f, 0);
    steam(14, 7, 5, f, 1);
    flush();
    return canvas;
  };
})();
return food_anpan_sesame_8bit;
},
function(){
const food_salt_butter_roll_8bit = (() => {
  // 塩パン　12fps・48コマ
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
    "......HHbHH......",
    "....bHBBBWBbB....",
    "...bBHWBbBBbBb...",
    "..bBBBBBbBWBBbB..",
    ".bBBBbBBbBBbBBbb.",
    "bBBBBbBBWBBbbBBbb",
    "bDDbbBBBBBBbbDDbb",
    "ddDDbBBBBBBbDDddd",
    ".dd..dYYYYYd..dd."
  ];
  const pal = {
    H: "#ffe8a3", B: "#e8a23d", b: "#9e541c",
    D: "#f2cc85", d: "#c48436",
    W: "#ffffff", Y: "#f7c43e"
  };

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    art(3, 10, rows, pal);

    // 岩塩の粒が順番にきらりと光る
    const ph = Math.floor(f / 8) % 3;
    if (ph === 0) { px(12, 11, "#e8f6ff"); dot(12, 10, "#ffffff"); }
    else if (ph === 1) { px(9, 12, "#e8f6ff"); dot(9, 11, "#ffffff"); }
    else { px(13, 13, "#e8f6ff"); dot(13, 12, "#ffffff"); }

    // 溶けバターの艶がきらめく
    const bt = f % 24;
    if (bt >= 6 && bt <= 12) px(10, 18, "#fff5b8");
    if (bt >= 14 && bt <= 20) px(12, 18, "#fff5b8");

    steam(9, 8, 4, f, 0);
    steam(14, 7, 5, f, 1);
    flush();
    return canvas;
  };
})();
return food_salt_butter_roll_8bit;
},
function(){
const drink_iced_matcha_latte_8bit = (() => {
  // アイス抹茶ラテ　12fps・48コマ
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
    ".........st..",
    "........sSt..",
    "........st...",
    ".......sSt...",
    "lLLLLLLstLLLl",
    "lGggGGggggGGr",
    "lGHHgGggGGggr",
    "lggggGHHggggr",
    ".lgGGGGGGggr.",
    ".lxxGGGGxxgr.",
    ".lWWxxxxWWwr.",
    ".lWWWWWWwwwr.",
    ".lWWWWWWwwwr.",
    "..lWWWWWwwr..",
    "..lcccccddr..",
    "...ccccddr..."
  ];
  const pal = {
    s: "#266e3c", S: "#74d482", t: "#143d22",
    L: "#e8f6ff", l: "#c7e2f2", r: "#8ea8c2",
    G: "#4ea845", g: "#2a6e30", x: "#94d97c",
    H: "#dcf7ff",
    W: "#ffffff", w: "#e2e8f0", c: "#d1e4f0", d: "#90abc4"
  };

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    art(6, 3, rows, pal);

    // 氷がゆらりとわずかに浮き沈み
    const bob1 = Math.sin(f * Math.PI / 12) > 0.55 ? 1 : 0;
    const bob2 = Math.sin(f * Math.PI / 12 + 2.8) > 0.55 ? 1 : 0;
    px(8, 9 + bob1, "#e6faff"); px(9, 9 + bob1, "#b8e6f5");
    px(12, 10 - bob2, "#e6faff"); px(13, 10 - bob2, "#b8e6f5");

    // 抹茶とミルクの二層境目がきらめく
    const sh = (f % 24) - 2;
    if (sh >= 0 && sh <= 8) px(8 + sh, 12, "#d8ffb8");
    const sh2 = Math.floor(f / 4) % 12;
    if (sh2 < 6) px(9 + sh2, 11, "#c2f598");

    // 透明カップ側面の冷えた光沢
    const gl = f % 24;
    if (gl >= 6 && gl <= 11) dot(7, 11, "#ffffff");
    if (gl >= 15 && gl <= 19) dot(16, 13, "#e8f6ff");

    flush();
    return canvas;
  };
})();
return drink_iced_matcha_latte_8bit;
},
function(){
const drink_hojicha_latte_8bit = (() => {
  // ほうじ茶ラテ　12fps・48コマ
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
      const dx = Math.round(Math.sin(k * 1.15 - f * Math.PI / 12 + seed * 1.9) * 0.7);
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
    ".MMmMttttMmMM..",
    "MMtTFFpFpFFTtM.",
    "MMmmTtTTtTTmMM.",
    "MHMMMMMMMMmmmMM",
    "MHMMMMMMMMmM..M",
    "MHMMMMMMMMmM..M",
    "MHMMMMMMMMmMMM.",
    "MccCccccccccc..",
    ".CCcccccccddC..",
    ".CCCddddddCC...",
    "..CCCCCCCCC...."
  ];
  const pal = {
    M: "#ebe2d5", H: "#ffffff", m: "#c7b6a3",
    t: "#7d4928", T: "#b57848",
    F: "#fffcf5", p: "#6e4022",
    C: "#85624c", c: "#b58b6d", d: "#593e2e"
  };

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    art(4, 9, rows, pal);

    // フォームミルクのほのかな艶ゆらぎ
    const gp = f % 24;
    if (gp >= 4 && gp <= 9) px(9, 10, "#ffffff");
    if (gp >= 14 && gp <= 19) px(12, 10, "#ffffff");

    // 湯気がゆらゆらと昇る
    steam(8, 8, 5, f, 0);
    steam(12, 7, 4, f, 2);
    flush();
    return canvas;
  };
})();
return drink_hojicha_latte_8bit;
},
function(){
const drink_chai_latte_8bit = (() => {
  // チャイラテ　12fps・48コマ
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
      const dx = Math.round(Math.sin(k * 1.15 - f * Math.PI / 12 + seed * 1.7) * 0.7);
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
    "..............kC",
    ".............kcC",
    ".......FFF..kcC.",
    ".....FFpFpFkcC..",
    "....FfFFpFFcC...",
    "....TffffffTT...",
    "..TTTMMHMMMmm...",
    "..T..MMHMMMmm...",
    "..T..MMHMMMmm...",
    "..TTTMMHMMMmm...",
    ".....MMmMMMdd...",
    ".....mMddddm....",
    "......mmmmm....."
  ];
  const pal = {
    k: "#4a1d11", c: "#8f4322", C: "#cc7645",
    F: "#ffffff", f: "#ebe3d8", p: "#9c4d26",
    T: "#c98952",
    M: "#4d8278", H: "#a8d9cc", m: "#2c544e", d: "#1a3330"
  };

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    art(3, 7, rows, pal);

    // フォーム上のシナモンパウダーがほのかに艶めく
    const tw = f % 24;
    if (tw >= 4 && tw <= 9) px(10, 9, "#ffffff");
    if (tw >= 14 && tw <= 18) px(13, 10, "#fff8ed");

    // 香り立つ湯気がゆらゆら昇る
    steam(8, 7, 4, f, 0);
    steam(12, 6, 4, f, 2);
    flush();
    return canvas;
  };
})();
return drink_chai_latte_8bit;
},
function(){
const drink_iced_cafe_latte_8bit = (() => {
  // アイスカフェラテ　12fps・48コマ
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
    "..LLLLLLLL..",
    ".lLLLLLLLLr.",
    "LceEEEEEeEcr",
    "LceeEEEEeEer",
    "LeEEeHHeeEer",
    "LeHHeeHHeeer",
    "LceeeHHeeeer",
    "LmMMmMmmmMMr",
    "LmMmMMMMmmmr",
    "LWWmmMMmmWwr",
    "LWWWWWwwwwWr",
    "LWWWWWWwwwWr",
    "LWWWWWWwwwWr",
    "Lccccccddddr",
    ".ccccdddddd."
  ];
  const pal = {
    L: "#edf8ff", l: "#c7e2f2", r: "#8ca8c4", c: "#d1e4f0", d: "#89a4bd",
    e: "#592b15", E: "#8f4922",
    m: "#b87e52", M: "#e0bfa0",
    H: "#e6faff",
    W: "#ffffff", w: "#e2e8f0"
  };

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    art(6, 4, rows, pal);

    // 四角い氷がかすかに浮き沈み
    const b1 = Math.sin(f * Math.PI / 12) > 0.5 ? 1 : 0;
    const b2 = Math.sin(f * Math.PI / 12 + 2.6) > 0.5 ? 1 : 0;
    px(8, 7 + b1, "#ffffff"); px(9, 7 + b1, "#bcebf7");
    px(12, 8 - b2, "#ffffff"); px(13, 8 - b2, "#bcebf7");

    // 結露した水滴がサイドをきらりと伝う
    const dr = Math.floor(f / 6) % 8;
    const dy = 7 + dr;
    if (dy <= 15) dot(5, dy, dr % 2 === 0 ? "#ffffff" : "#bcebf7");
    dot(18, 10, f % 24 < 12 ? "#e8f8ff" : "#9ad3f0");

    // ミルク層のハイライトきらめき
    if (f % 24 < 8) px(8, 13, "#f2faff");

    flush();
    return canvas;
  };
})();
return drink_iced_cafe_latte_8bit;
},
function(){
const drink_caramel_macchiato_8bit = (() => {
  // キャラメルマキアート　12fps・48コマ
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
    "...........sK",
    "..........sK.",
    ".........sK..",
    "...FFF..sK...",
    ".FFgFgFFsF...",
    "FgFFgFFgFFF..",
    "lEeeeeeeeEEr.",
    "lEeeeeeeEEer.",
    "lEeeeeeeeEEr.",
    ".lBBbbbbBBbr.",
    ".lBbbbbbBBbr.",
    ".lBbbbbbBBbr.",
    ".lWWWWWwwwWr.",
    "..lWWWWwwwr..",
    "..lWWWWwwwr..",
    "..lccccdddr..",
    "...ccccddr..."
  ];
  const pal = {
    s: "#ed9d2b", K: "#7a3609",
    F: "#ffffff", g: "#f2a92c",
    l: "#e8f6ff", r: "#8ca8c4", c: "#d1e4f0", d: "#89a4bd",
    e: "#4f2213", E: "#7d3d22",
    b: "#ab622b", B: "#de954a",
    W: "#ffffff", w: "#e2e8f0"
  };

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    art(6, 3, rows, pal);

    // 格子キャラメルソースが黄金色にきらめく
    const tw = f % 24;
    if (tw >= 4 && tw <= 9) px(9, 7, "#ffe678");
    if (tw >= 14 && tw <= 18) px(12, 8, "#ffe678");

    // 3層の境界がさりげなく光る
    const sh = (f % 24) - 2;
    if (sh >= 0 && sh <= 7) {
      px(8 + sh, 12, "#f7c278");
    }

    // ストロー内を小さな気泡がすーっと昇る
    const bt = f % 16;
    if (bt < 12) {
      const step = Math.floor(bt / 3);
      dot(14 + step, 6 - step, "#fff7d1");
    }

    flush();
    return canvas;
  };
})();
return drink_caramel_macchiato_8bit;
}
]);
