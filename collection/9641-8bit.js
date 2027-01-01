window.pixelBatch("9641-8bit",[
function(){
const deco_heart_balloon_8bit = (() => {
  // ハート型風船　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];
  function px(x, y, c) { if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c; }
  function art(x, y, rows, pal) { rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]); }); }
  function dot(x, y, c) { if (x >= 0 && y >= 0 && x < S && y < S) post.push([x, y, c]); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    out.forEach((c, i) => { if (c) { ctx.fillStyle = c; ctx.fillRect(i % S, Math.floor(i / S), 1, 1); } });
  }

  const HEART = [
    "..RRRR...RRRR..",
    ".RHHHRR.RRRRRr.",
    "RHWWHRRRRRRRRrr",
    "RHWHRRRRRRRRRrr",
    "RHRRRRRRRRRRRrr",
    ".RRRRRRRRRRRrr.",
    "..RRRRRRRRRrr..",
    "...RRRRRRRrr...",
    "....RRRRRrr....",
    ".....RRRrr.....",
    "......Rrr......",
    ".......r......."
  ];

  function scene(f) {
    const y = 3 + Math.round(Math.sin(f * Math.PI / 24));
    art(4, y, HEART, { R: "#ea2840", r: "#a60f30", H: "#ff7078", W: "#ffffff" });
    // 表面を斜めに流れる艶
    const p = f - 8;
    HEART.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const d = i + j - p;
        if (d >= 0 && d < 2 && (row[i] === "R" || row[i] === "r")) px(4 + i, y + j, d ? "#ff6470" : "#ff9aa2");
      }
    });
    // 右肩のきらめき
    if (f >= 30 && f < 40) {
      px(15, y + 2, "#ffffff");
      if (f >= 33 && f < 37) { px(14, y + 2, "#ffc4c8"); px(16, y + 2, "#ffc4c8"); px(15, y + 1, "#ffc4c8"); px(15, y + 3, "#ffc4c8"); }
    }
    // 結び目と白いカールリボン
    px(10, y + 12, "#ff5a68"); px(11, y + 12, "#d81c38"); px(12, y + 12, "#a60f30");
    for (let i = 0; i < 4; i++) {
      const w = i ? Math.round(Math.sin(i * 1.1 - f * Math.PI / 12) * 0.8) : 0;
      const x = 10 + [0, -1, 0, 1][i] + w;
      px(x, y + 13 + i, "#ffffff");
      px(x + 1, y + 13 + i, "#c4d0f4");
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
return deco_heart_balloon_8bit;
},
function(){
const deco_wooden_sign_welcome_8bit = (() => {
  // 木の小さな看板　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];
  function px(x, y, c) { if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c; }
  function dot(x, y, c) { if (x >= 0 && y >= 0 && x < S && y < S) post.push([x, y, c]); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    out.forEach((c, i) => { if (c) { ctx.fillStyle = c; ctx.fillRect(i % S, Math.floor(i / S), 1, 1); } });
  }

  const BOARD = [
    "..OOOOOOOOOOO..",
    ".BOLLLLLLLLLOB.",
    "BLLLLLLFLLLLLLB",
    "BLLLLLFFFLLLLLB",
    "BDDDDFFYFFDDDDB",
    "BLLLLLFFFLLLLLB",
    "BLLLLLLFLLLLLLB",
    "BDDDDDDDDDDDDDB",
    ".BBBBBBBBBBBBB."
  ];
  const LEAF_TOP = ["GG...", "gGGR.", ".gGRr", "..g.."];
  const LEAF_LOW = ["..Gg.", ".RRGG", "gGrgG", "gg..."];

  function scene(f) {
    const s = Math.sin(f * Math.PI / 24);
    const off = y => Math.round(s * 1.3 * (y - 2) / 16);
    const swing = (x, y, rows, pal) => rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i + off(y + j), y + j, pal[row[i]]);
    });
    // 留め具
    px(11, 2, "#eef2ff"); px(12, 2, "#aab2cc"); px(11, 3, "#aab2cc"); px(12, 3, "#737c9a");
    // 鎖
    for (let i = 1; i <= 4; i++) {
      const y = 3 + i, o = off(9);
      const c = i % 2 ? "#4a4f6c" : "#9aa4c0";
      dot(11 + Math.round((-5 + o) * i / 5), y, c);
      dot(12 + Math.round((5 + o) * i / 5), y, c);
    }
    swing(4, 9, BOARD, { O: "#ffe0a0", L: "#eeb866", D: "#cc8a40", B: "#9c5626", F: "#fffaf0", Y: "#ffb614" });
    swing(3, 8, LEAF_TOP, { G: "#56c848", g: "#1f7c38", R: "#f0444c", r: "#a8182c" });
    swing(15, 16, LEAF_LOW, { G: "#56c848", g: "#1f7c38", R: "#f0444c", r: "#a8182c" });
    // 上枠の光
    const gx = 7 + Math.floor((f % 24) / 3);
    if (f % 24 < 18) { px(gx + off(9), 9, "#fff8d8"); px(gx + 1 + off(9), 9, "#fff8d8"); }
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
return deco_wooden_sign_welcome_8bit;
},
function(){
const deco_ceramic_vase_blue_8bit = (() => {
  // 青い一輪挿し　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];
  function px(x, y, c) { if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c; }
  function art(x, y, rows, pal) { rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]); }); }
  function dot(x, y, c) { if (x >= 0 && y >= 0 && x < S && y < S) post.push([x, y, c]); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    out.forEach((c, i) => { if (c) { ctx.fillStyle = c; ctx.fillRect(i % S, Math.floor(i / S), 1, 1); } });
  }

  const VASE = [
    "...hhBBBdd...",
    ".....Bdd.....",
    "....hBddd....",
    "..BhhBBBddd..",
    ".BhhBBBBBddd.",
    ".BhBBBBBBBdd.",
    "BBhBBBBBBBBdd",
    "mBmBmBmBmBmBB",
    "mmmmmmmmmmmmm",
    ".WWwwwwwwwAm.",
    "..WwwwwwwAA..",
    "....AAAAA...."
  ];
  const FLOWER = [
    ".WwW.",
    "WWYWW",
    "wYYYw",
    "WWYWw",
    ".Www."
  ];

  function scene(f) {
    const a = Math.round(Math.sin(f * Math.PI / 24));
    const b = Math.round(Math.sin(f * Math.PI / 24 - 1.4));
    // 茎と葉
    [[10, 8], [9, 7], [8, 7], [12, 8], [13, 7], [14, 6]].forEach(([x, y], i) => px(x + (y < 8 ? (i < 3 ? a : b) : 0), y, "#3d9c40"));
    px(9, 8, "#8ad858"); px(13, 8, "#8ad858"); px(14, 8, "#56b848");
    art(4 + a, 2 + 1, FLOWER, { W: "#ffffff", w: "#ccd8f6", Y: "#ffbc10" });
    art(13 + b, 2, FLOWER, { W: "#ffffff", w: "#ccd8f6", Y: "#ffbc10" });
    art(5, 9, VASE, { h: "#86aef8", B: "#3156c4", d: "#182a74", m: "#86a8ec", W: "#ffffff", w: "#e6ecfc", A: "#aebadc" });
    // 釉薬の光が横切る
    const p = 4 + Math.floor(f / 2);
    for (let y = 12; y <= 18; y++) {
      const x = p - Math.floor((y - 12) / 2);
      if (x >= 7 && x <= 14) px(x, y, y < 16 ? "#d4e6ff" : "#ffffff");
    }
    if (f >= 32 && f < 42) {
      dot(18, 12, "#2c7ce0");
      if (f >= 35 && f < 39) { dot(17, 12, "#6ab0ff"); dot(19, 12, "#6ab0ff"); dot(18, 11, "#6ab0ff"); dot(18, 13, "#6ab0ff"); }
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
return deco_ceramic_vase_blue_8bit;
},
function(){
const deco_dream_star_mobile_8bit = (() => {
  // 星と雲のモビール　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];
  function px(x, y, c) { if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c; }
  function art(x, y, rows, pal) { rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]); }); }
  function dot(x, y, c) { if (x >= 0 && y >= 0 && x < S && y < S) post.push([x, y, c]); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    out.forEach((c, i) => { if (c) { ctx.fillStyle = c; ctx.fillRect(i % S, Math.floor(i / S), 1, 1); } });
  }

  const CLOUD = [
    "......WWWWW......",
    "...WWWWWWWWWW....",
    "..WWWWWWWWWWWWW..",
    ".WWWWWWWWWWWWWWw.",
    "WWWkkWWWWWWkkWWWw",
    "WWppWWWkkWWWppWww",
    ".wwwwwwwwwwwwwww.",
    "..sss.sssss.sss.."
  ];
  const STAR = [
    "..H..",
    "..H..",
    "YHHYo",
    ".YYo.",
    ".o.o."
  ];

  function scene(f) {
    // 吊り金具と雲
    px(11, 2, "#ffd23c"); px(12, 2, "#d89410");
    art(3, 3, CLOUD, { W: "#ffffff", w: "#d8e0fa", s: "#a8b4e4", k: "#4a3c70", p: "#ff9cb4" });
    [[5, 13, 0], [11, 16, 1], [17, 13, 2]].forEach(([cx, top, i]) => {
      const dx = Math.round(Math.sin(f * Math.PI / 12 + i * Math.PI * 2 / 3));
      // 細い糸
      const end = top - 1;
      for (let y = 11; y <= end; y++) dot(cx + Math.round(dx * (y - 10) / (end - 9)), y, "#6c6690");
      const lit = Math.floor(f / 8) % 3 === i;
      art(cx - 2 + dx, top, STAR, lit ? { Y: "#ffe23c", H: "#ffffff", o: "#f0a810" } : { Y: "#ffc41c", H: "#ffec80", o: "#d88408" });
    });
    // 瞬きの光
    const t = f % 8, who = Math.floor(f / 8) % 3;
    if (t >= 2 && t < 6) {
      const [x, y] = [[2, 11], [18, 19], [20, 11]][who];
      dot(x, y, "#ffb000");
      if (t >= 3 && t < 5) { dot(x - 1, y, "#ffd860"); dot(x + 1, y, "#ffd860"); dot(x, y - 1, "#ffd860"); dot(x, y + 1, "#ffd860"); }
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
return deco_dream_star_mobile_8bit;
},
function(){
const mat_gold_ingot_stack_8bit = (() => {
  // 金の延べ棒束　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];
  function px(x, y, c) { if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c; }
  function dot(x, y, c) { if (x >= 0 && y >= 0 && x < S && y < S) post.push([x, y, c]); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    out.forEach((c, i) => { if (c) { ctx.fillStyle = c; ctx.fillRect(i % S, Math.floor(i / S), 1, 1); } });
  }

  // 明るい上面・光る稜線・濃い正面の台形
  const BAR = [
    ".MMMMMMM.",
    ".MWWMMMM.",
    ".HHHHHHH.",
    ".YYYYYYo.",
    "YYYhhhYYo",
    "ooooooodd"
  ];
  const PAL = { H: "#fffbc4", W: "#ffffff", M: "#ffe04a", Y: "#e89e0c", h: "#ffd838", o: "#b86c04", d: "#7e4402" };

  function spark(x, y, t) {
    if (t < 0 || t >= 10) return;
    dot(x, y, "#fff6b0");
    if (t >= 2 && t < 8) { dot(x - 1, y, "#f0a000"); dot(x + 1, y, "#f0a000"); dot(x, y - 1, "#f0a000"); dot(x, y + 1, "#f0a000"); }
    if (t >= 4 && t < 6) { dot(x, y - 2, "#ffc830"); dot(x, y + 2, "#ffc830"); dot(x - 2, y, "#ffc830"); dot(x + 2, y, "#ffc830"); }
  }

  function scene(f) {
    const p = f * 1.25 - 6;
    [[7, 7], [2, 14], [12, 14]].forEach(([x, y]) => {
      BAR.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          let c = PAL[row[i]];
          const d = x + i + y + j - Math.floor(p) - 8;
          if (c && d >= 0 && d < 3) c = d === 1 ? "#ffffff" : "#fff6b8";
          px(x + i, y + j, c);
        }
      });
    });
    spark(18, 6, f - 2);
    spark(4, 10, f - 18);
    spark(19, 11, f - 33);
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
return mat_gold_ingot_stack_8bit;
},
function(){
const mat_gem_emerald_cut_8bit = (() => {
  // カットエメラルド　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];
  function px(x, y, c) { if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c; }
  function art(x, y, rows, pal) { rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]); }); }
  function dot(x, y, c) { if (x >= 0 && y >= 0 && x < S && y < S) post.push([x, y, c]); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    out.forEach((c, i) => { if (c) { ctx.fillStyle = c; ctx.fillRect(i % S, Math.floor(i / S), 1, 1); } });
  }

  // 1〜8は外周のカット面、L は段差の稜線、T/U は中央の面
  const GEM = [
    "....1111111....",
    "...811111112...",
    "..88111111122..",
    ".888LLLLLLL222.",
    "888LUUUUUUTL222",
    "77LUWWUUUTTTL33",
    "77LUWUUUTTTTL33",
    "77LUUUUTTTTTL33",
    "77LUUUTTTTTVL33",
    "77LUUTTTTTVVL33",
    "77LUTTTTTVVVL33",
    "77LTTTTTVVVVL33",
    "77LTTTTVVVVVL33",
    "666LTVVVVVVL444",
    ".666LLLLLLL444.",
    "..66555555544..",
    "...655555554...",
    "....5555555...."
  ];
  const BASE = {
    1: "#8af4ba", 2: "#3ccc86", 3: "#107848", 4: "#085434", 5: "#12905a", 6: "#1ea86a", 7: "#56dc9c", 8: "#c0ffda",
    L: "#0a6a42", T: "#1cb06e", U: "#46da94", V: "#128c58", W: "#e4fff0"
  };
  const ORDER = [8, 1, 2, 3, 4, 5, 6, 7];
  const SPOT = [[7, 6], [11, 4], [15, 6], [17, 11], [15, 17], [11, 19], [7, 17], [5, 11]];

  function scene(f) {
    const k = Math.floor(f / 6), t = f % 6;
    const pal = Object.assign({}, BASE);
    pal[ORDER[k]] = t >= 1 && t < 5 ? "#f0fff6" : "#bcffd8";
    pal[ORDER[(k + 7) % 8]] = t < 3 ? "#90f0bc" : BASE[ORDER[(k + 7) % 8]];
    art(4, 3, GEM, pal);
    const [sx, sy] = SPOT[k];
    if (t >= 1 && t < 5) {
      px(sx, sy, "#ffffff");
      if (t >= 2 && t < 4) { px(sx - 1, sy, "#ffffff"); px(sx + 1, sy, "#ffffff"); px(sx, sy - 1, "#ffffff"); px(sx, sy + 1, "#ffffff"); }
    }
    if (f >= 8 && f < 20) {
      dot(20, 3, "#10a860");
      if (f >= 11 && f < 17) { dot(19, 3, "#4ce098"); dot(21, 3, "#4ce098"); dot(20, 2, "#4ce098"); dot(20, 4, "#4ce098"); }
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
return mat_gem_emerald_cut_8bit;
},
function(){
const mat_gem_ruby_cut_8bit = (() => {
  // カットルビー　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];
  function px(x, y, c) { if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c; }
  function art(x, y, rows, pal) { rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]); }); }
  function dot(x, y, c) { if (x >= 0 && y >= 0 && x < S && y < S) post.push([x, y, c]); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    out.forEach((c, i) => { if (c) { ctx.fillStyle = c; ctx.fillRect(i % S, Math.floor(i / S), 1, 1); } });
  }

  const GEM = [
    "....aaabbbbbccc....",
    "...aaabbbbbbbccc...",
    "..daaaebbbbbfcccg..",
    ".dddaeeebbbfffcggg.",
    "ddddeeeeebfffffgggg",
    "hhhhhhhhhhhhhhhhhhh",
    ".iiiijjjjkllllmmmm.",
    "..iiijjjjklllmmmm..",
    "...iiijjjkllmmmm...",
    "....iijjjkllmmm....",
    ".....ijjjkllmm.....",
    "......jjjkllm......",
    ".......jjkll.......",
    "........jkl........",
    ".........k........."
  ];
  const BASE = {
    a: "#ffaab8", b: "#ff586c", c: "#e01c3c", d: "#ff7e8e", e: "#f4304c", f: "#c00c2c", g: "#900822",
    h: "#ffc8d0", i: "#e81c38", j: "#ff4056", k: "#a80828", l: "#cc102e", m: "#78041e"
  };
  const ORDER = ["a", "b", "c", "g", "m", "j", "i", "d"];
  const SPOT = [[6, 7], [11, 6], [16, 7], [18, 9], [15, 12], [9, 13], [6, 12], [4, 9]];

  function scene(f) {
    const k = Math.floor(f / 6), t = f % 6;
    const pal = Object.assign({}, BASE);
    pal[ORDER[k]] = t >= 1 && t < 5 ? "#ffe4e8" : "#ffa0ac";
    art(2, 5, GEM, pal);
    const [sx, sy] = SPOT[k];
    if (t >= 1 && t < 5) {
      px(sx, sy, "#ffffff");
      if (t >= 2 && t < 4) { px(sx - 1, sy, "#ffffff"); px(sx + 1, sy, "#ffffff"); px(sx, sy - 1, "#ffffff"); px(sx, sy + 1, "#ffffff"); }
    }
    // 宝石の上の星光
    [[4, 2, f - 6], [19, 2, f - 30]].forEach(([x, y, p]) => {
      if (p < 0 || p >= 12) return;
      dot(x, y, "#ff2848");
      if (p >= 3 && p < 9) { dot(x - 1, y, "#ff7488"); dot(x + 1, y, "#ff7488"); dot(x, y - 1, "#ff7488"); dot(x, y + 1, "#ff7488"); }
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
return mat_gem_ruby_cut_8bit;
},
function(){
const mat_gem_sapphire_cut_8bit = (() => {
  // カットサファイア　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];
  function px(x, y, c) { if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c; }
  function dot(x, y, c) { if (x >= 0 && y >= 0 && x < S && y < S) post.push([x, y, c]); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    out.forEach((c, i) => { if (c) { ctx.fillStyle = c; ctx.fillRect(i % S, Math.floor(i / S), 1, 1); } });
  }

  // 左から時計回りの8方向
  const RIM = ["#3a74ee", "#a4ccff", "#6ca4ff", "#3a74ee", "#1a40b4", "#0c2068", "#122c88", "#2254d4"];
  const STAR = ["#1e4cc4", "#74b2ff", "#3a74ee", "#1a40b4", "#2254d4", "#122c88", "#3a74ee", "#1a40b4"];
  const SPOT = [[5, 11], [7, 5], [11, 3], [15, 5], [17, 11], [15, 17], [11, 19], [7, 17]];

  function scene(f) {
    const k = Math.floor(f / 6), t = f % 6;
    for (let y = 2; y <= 20; y++) {
      for (let x = 4; x <= 18; x++) {
        const nx = (x - 11) / 7.4, ny = (y - 11) / 9.3, r = Math.sqrt(nx * nx + ny * ny);
        if (r > 1) continue;
        const a = Math.atan2(ny, nx) + Math.PI;
        let c;
        if (r < 0.46) c = nx + ny < -0.12 ? "#549aff" : nx + ny > 0.28 ? "#1c48c0" : "#2c64e0";
        else if (r < 0.72) {
          const s = Math.floor(a / (Math.PI / 4)) % 8;
          c = s === (k + 6) % 8 ? "#8cd4ff" : STAR[s];
        } else {
          const s = Math.floor((a + Math.PI / 8) / (Math.PI / 4)) % 8;
          c = s === k ? (t >= 1 && t < 5 ? "#dcf6ff" : "#8cd4ff") : RIM[s];
        }
        px(x, y, c);
      }
    }
    px(8, 8, "#e4f4ff"); px(9, 7, "#e4f4ff"); px(8, 9, "#a4ccff");
    const [sx, sy] = SPOT[k];
    if (t >= 1 && t < 5) {
      px(sx, sy, "#ffffff");
      if (t >= 2 && t < 4) { px(sx - 1, sy, "#ffffff"); px(sx + 1, sy, "#ffffff"); px(sx, sy - 1, "#ffffff"); px(sx, sy + 1, "#ffffff"); }
    }
    [[19, 4, f - 4], [3, 18, f - 28]].forEach(([x, y, p]) => {
      if (p < 0 || p >= 12) return;
      dot(x, y, "#1868e0");
      if (p >= 3 && p < 9) { dot(x - 1, y, "#50b0ff"); dot(x + 1, y, "#50b0ff"); dot(x, y - 1, "#50b0ff"); dot(x, y + 1, "#50b0ff"); }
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
return mat_gem_sapphire_cut_8bit;
},
function(){
const mat_clay_lump_8bit = (() => {
  // 茶色の粘土塊　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];
  function px(x, y, c) { if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c; }
  function dot(x, y, c) { if (x >= 0 && y >= 0 && x < S && y < S) post.push([x, y, c]); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    out.forEach((c, i) => { if (c) { ctx.fillStyle = c; ctx.fillRect(i % S, Math.floor(i / S), 1, 1); } });
  }

  const BALL = ["..KKK..", ".KhhbK.", "KhhbbsK", "KhbbssK", "KbbsssK", ".KsssK.", "..KKK.."];

  function scene(f) {
    // ぽよんと弾んで収まる伸び縮み
    const sq = f < 24 ? Math.sin(f * Math.PI / 6) * (1 - f / 24) * 1.5 : Math.sin((f - 24) * Math.PI / 12) * 0.4;
    const W = 7.6 + sq, H = 14 - sq * 1.6, cy = 19.6 - H * 0.42;
    for (let y = 2; y <= 19; y++) {
      for (let x = 2; x <= 19; x++) {
        const nx = (x - 10.5) / W, ny = (y - cy) / (y < cy ? H * 0.58 : H * 0.42);
        if (Math.pow(Math.abs(nx), 2.3) + Math.pow(Math.abs(ny), y < cy ? 2 : 3.2) > 1) continue;
        const l = -(nx * 0.55 + ny * 0.75);
        px(x, y, l > 0.6 ? "#f4aa70" : l > 0.2 ? "#de8450" : l > -0.35 ? "#c06438" : "#924028");
      }
    }
    const top = Math.round(cy - H * 0.58);
    // 指で押したくぼみ
    const dy = top + 4;
    px(11, dy, "#8a3620"); px(12, dy, "#8a3620"); px(13, dy, "#8a3620");
    px(10, dy + 1, "#8a3620"); px(11, dy + 1, "#a44c2c"); px(12, dy + 1, "#a44c2c"); px(13, dy + 1, "#b05830");
    px(11, dy + 2, "#f4aa70"); px(12, dy + 2, "#f4aa70");
    // 表面の艶
    px(6, top + 3, "#ffe2c4"); px(7, top + 2, "#ffe2c4"); px(8, top + 2, "#ffe2c4");
    if (f % 24 >= 8 && f % 24 < 16) px(6, top + 4, "#ffe2c4");
    // 粒の質感
    px(6, 15, "#a44c2c"); px(9, 17, "#de8450"); px(13, 15, "#e8945c");
    // 小さな丸め粘土
    const hop = f >= 6 && f < 14 ? -1 : 0;
    BALL.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const x = 15 + i, y = 14 + j + hop;
        if (row[i] === "K") { if (g[y * S + x]) px(x, y, K); }
        else if (row[i] !== ".") px(x, y, { h: "#f4aa70", b: "#d07444", s: "#98442a" }[row[i]]);
      }
    });
    // 艶の星
    if (f >= 28 && f < 40) {
      dot(5, 4, "#e87828");
      if (f >= 31 && f < 37) { dot(4, 4, "#ffb060"); dot(6, 4, "#ffb060"); dot(5, 3, "#ffb060"); dot(5, 5, "#ffb060"); }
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
return mat_clay_lump_8bit;
},
function(){
const mat_silk_thread_spool_8bit = (() => {
  // 白い絹糸巻き　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];
  function px(x, y, c) { if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c; }
  function art(x, y, rows, pal) { rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]); }); }
  function dot(x, y, c) { if (x >= 0 && y >= 0 && x < S && y < S) post.push([x, y, c]); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    out.forEach((c, i) => { if (c) { ctx.fillStyle = c; ctx.fillRect(i % S, Math.floor(i / S), 1, 1); } });
  }

  const TOP = [
    "..hhhhhhhhh..",
    "hhhLLKKKLLLLo",
    "oLLLLLLLLLLoo",
    ".dddddddddd.."
  ];
  const THREAD = [
    "WWWWWWWWsSS",
    "wwwWWWWwwsS",
    "WWWWWWWWsSS",
    "WWWwwwwwwsS",
    "WwwwWWWWsSS",
    "wWWWWWWwwsS",
    "WWWWWwwwsSS",
    "WWwwwWWWwsS",
    "sssssssssSS"
  ];
  const LOW = [
    ".hhhhhhhhhhh.",
    "hLLLLLLLLLLoo",
    "oooooooooooodd"
  ];
  const WOOD = { h: "#ffd088", L: "#dc9448", o: "#a85e28", d: "#7a3c18", K: "#4a2414" };

  function scene(f) {
    art(3, 3, TOP, WOOD);
    art(4, 7, THREAD, { W: "#f4f5fd", w: "#ccd2ea", s: "#b4bada", S: "#959cc4" });
    art(3, 17, LOW, WOOD);
    // 絹の光沢が横に走る
    const p = 3 + Math.floor(f / 2) % 16;
    for (let y = 7; y <= 15; y++) {
      const x = p - Math.floor((y - 7) / 4);
      if (x >= 4 && x <= 13) { px(x, y, "#ffffff"); px(x + 1, y, "#fff2c4"); }
    }
    // ふわりと伸びた糸先
    const w = i => Math.round(Math.sin(f * Math.PI / 12 - i * 0.9) * Math.min(1, i / 2));
    [[15, 13], [16, 13], [17, 12], [18, 11], [19, 10], [20, 9]].forEach(([x, y], i) => {
      const ny = y + w(i);
      px(x, ny, "#ffffff");
      px(x, ny + 1, i % 3 === 2 ? "#ffffff" : "#c4ccec");
    });
    if (f >= 36 && f < 46) {
      dot(19, 4, "#e8a820");
      if (f >= 39 && f < 43) { dot(18, 4, "#ffd460"); dot(20, 4, "#ffd460"); dot(19, 3, "#ffd460"); dot(19, 5, "#ffd460"); }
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
return mat_silk_thread_spool_8bit;
}
]);
