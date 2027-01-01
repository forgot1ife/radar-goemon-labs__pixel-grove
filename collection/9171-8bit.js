window.pixelBatch("9171-8bit",[
function(){
const equip_chainmail_shirt_8bit = (() => {
  // 鎖帷子 12fps・48コマ
  const S = 24, N = 48;
  const K = "#191e2e";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    }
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
    L: "#d6e2f4", M: "#98a6c2", D: "#606c8a", N: "#24283b",
    B: "#8a4e26", b: "#c2783e", d: "#542c16",
    G: "#f6c436", g: "#fff098", W: "#ffffff"
  };

  const shirt = [
    "....MMNNNNNMM....",
    "...LMMLNNNLMML...",
    "..LMMLMLMLMLMML..",
    ".LMLMLMLMLMLMLML.",
    "LMLMLMLMLMLMLMLML",
    "MDMLMLMLMLMLMLMDM",
    "DD.LMLMLMLMLML.DD",
    "...MLMLMLMLMLM...",
    "...LMLMLMLMLML...",
    "...MLMLMLMLMLM...",
    "...BBBBGGGBBBB...",
    "...dbbdGgGbbbd...",
    "...LMLMLMLMLML...",
    "...MLMLMLMLMLM...",
    "...LMLMLMLMLML...",
    "...DMDDMDMDDMD...",
    "...D.DD.DD.D.D..."
  ];

  function scene(f) {
    art(3, 3, shirt, pal);

    // 鎖の網目に沿って細かな光沢が波打つ
    const wave = (f % 24) - 4;
    for (let y = 4; y <= 18; y++) {
      if (y === 13 || y === 14) continue;
      for (let x = 6; x <= 17; x++) {
        if ((x + y) % 2 !== 0) continue;
        const dist = (x - 6) + (y - 4) * 0.55 - wave;
        if (dist >= 0 && dist < 2.4) {
          const i = y * S + x;
          if (g[i] === pal.L || g[i] === pal.M) {
            dot(x, y, dist < 1.1 ? pal.W : "#e2ecff");
          }
        }
      }
    }

    // バックルのキラリ
    if (f >= 18 && f <= 23) {
      dot(11, 13, "#ffffff");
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
return equip_chainmail_shirt_8bit;
},
function(){
const equip_wizard_robe_blue_8bit = (() => {
  // 蒼の魔導ローブ 12fps・36コマ
  const S = 24, N = 36;
  const K = "#11162c";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    }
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
    L: "#387ae8", B: "#1e52bd", D: "#12327a", N: "#0e1530",
    G: "#f6c634", g: "#fff098", W: "#ffffff"
  };

  const upper = [
    ".....GNNNNNNG....",
    "....GBGNNNNGDG...",
    "...LLBGNNNGGBDD..",
    "..LLBBBGNGGBBDDD.",
    ".LLBBBBGGGBBBBDDD",
    "GLBBBBBGGBBBBDDDG",
    "GLBBBBBGGBBBBDDDG",
    "GG.BBBBGGGBBD..GG",
    "...GGGGGGGGGG....",
    "...LLBBBGGBBD...."
  ];
  const skirtA = [
    "...LBBBBGGBBD...",
    "..LLBBBBGGBBDD..",
    "..LLBBBBGGBBDD..",
    "..LBBBBBGGBBDD..",
    ".LLBBBBBGGBBDDD.",
    ".GGGGGGGGGGGGGG."
  ];
  const skirtB = [
    "...LBBBBGGBBD...",
    "...LLBBBGGBBDD..",
    "..LLBBBBGGBBDD..",
    "..LLBBBBGGBBDDD.",
    "..LBBBBBGGBBDDD.",
    "..GGGGGGGGGGGGG."
  ];

  function scene(f) {
    const sway = Math.sin(f * Math.PI / 9);
    const sShift = sway > 0.3 ? 1 : (sway < -0.3 ? -1 : 0);

    art(3, 3, upper, pal);
    art(4, 13, (f % 18 < 9) ? skirtA : skirtB, pal);

    // 裾のふわりとした揺れ
    if (sShift !== 0) {
      px(sShift > 0 ? 19 : 4, 18, pal.G);
      px(sShift > 0 ? 18 : 5, 17, pal.D);
    }
    // 星飾り・三日月模様の瞬き
    const st1 = (f % 24 < 8) ? pal.W : pal.g;
    const st2 = ((f + 12) % 24 < 8) ? pal.W : pal.g;
    dot(8, 7, st1);
    dot(15, 7, st2);
    dot(7, 15, st2);
    dot(15, 16, st1);
    dot(14, 14, pal.G);

    // 魔力の光の粒がふわりと上昇
    const p1 = f % 18;
    if (p1 < 12) dot(20, 14 - Math.floor(p1 / 3), p1 < 6 ? "#d8f4ff" : "#80c8ff");
    const p2 = (f + 9) % 18;
    if (p2 < 10) dot(2, 13 - Math.floor(p2 / 3), "#b8e4ff");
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
return equip_wizard_robe_blue_8bit;
},
function(){
const equip_iron_gloves_8bit = (() => {
  // 鋼の小手 12fps・36コマ
  const S = 24, N = 36;
  const K = "#192034";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    }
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
    W: "#eff6ff", L: "#c4d4ea", M: "#869ab8", D: "#4e6080",
    B: "#784422", b: "#a66436"
  };

  const gloveL = [
    ".W.L.L.",
    "LMLMLMD",
    "LMLMLMD",
    "LLMMMDD",
    "WLLMMMD",
    "LLMMMD.",
    ".LLLLD.",
    ".MMMMD.",
    ".LMMMDD",
    "WLLMMDD",
    "LLLLMMD",
    "bBBBBb.",
    "DDDDDD."
  ];
  const gloveR = [
    ".L.L.W.",
    "DMLMLML",
    "DMLMLML",
    "DDMMMLL",
    "DMMMLLW",
    ".DMMMLL",
    ".DLLLL.",
    ".DMMMM.",
    "DDMMML.",
    "DDMMLLW",
    "DMMLLLL",
    ".bBBBBb",
    ".DDDDDD"
  ];

  function scene(f) {
    const gripL = (f >= 6 && f < 18) ? 1 : 0;
    const gripR = (f >= 18 && f < 30) ? 1 : 0;

    art(3, 5 + gripL, gloveL, pal);
    art(14, 5 + gripR, gloveR, pal);

    // 関節をなぞる金属の輝き
    const t = f % 18;
    if (t < 8) {
      const sy = 6 + t;
      dot(5, sy + gripL, "#ffffff");
      dot(18, sy + gripR, "#ffffff");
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
return equip_iron_gloves_8bit;
},
function(){
const equip_gold_crown_8bit = (() => {
  // 王の金冠 12fps・36コマ
  const S = 24, N = 36;
  const K = "#29161a";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    }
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
    L: "#fff08e", G: "#f4be28", D: "#be7616",
    V: "#d4263e", v: "#8f1428",
    R: "#ff324e", B: "#2888ff", E: "#30d068", W: "#fff8f4"
  };

  const crown = [
    "........L........",
    ".......LGL.......",
    ".......GGG.......",
    "W.....VVGVV.....W",
    "LL...VVGGGVV...DD",
    "LG..vvLGGGLvv..GD",
    "LGLvvLGBGGLvvvDGD",
    "LGGvvLGGGRGvvDGGD",
    "LGGGLGGGRGGGLGGGD",
    ".LGGGGGGGGGGGGGD.",
    ".GGDGGLGGGLGGDGG.",
    ".GGBGGRGGGRGGDGG.",
    ".LGGGGGGGGGGGGGD.",
    ".DDDDDDDDDDDDDDD."
  ];

  function scene(f) {
    art(3, 5, crown, pal);

    // 宝石が順番にきらきらと光を放つ
    const idx = Math.floor(f / 6) % 6;
    const spots = [
      [11, 12],
      [6, 16],
      [11, 16],
      [16, 16],
      [11, 6],
      [3, 8]
    ];
    const [sx, sy] = spots[idx];
    dot(sx, sy, "#ffffff");
    if (f % 6 >= 1 && f % 6 <= 4) {
      if (sx > 2) dot(sx - 1, sy, "#fff8c8");
      if (sx < 21) dot(sx + 1, sy, "#fff8c8");
      if (sy > 2) dot(sx, sy - 1, "#fff8c8");
      if (sy < 21) dot(sx, sy + 1, "#fff8c8");
    }

    if (f % 18 < 6) dot(19, 8, "#ffffff");
    if ((f + 9) % 18 < 6) dot(9, 16, "#b8e4ff");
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
return equip_gold_crown_8bit;
},
function(){
const equip_emerald_pendant_8bit = (() => {
  // 緑玉のペンダント 12fps・48コマ
  const S = 24, N = 48;
  const K = "#1f1d14";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    }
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
    L: "#fff098", G: "#f4c230", D: "#b87616",
    W: "#e8fff2", e: "#68f29e", E: "#1ca858", d: "#0e6436"
  };

  const chain = [
    ".GGGGGGGGGG.",
    "LG........GD",
    "G..........D",
    ".G........D.",
    "..G......D..",
    "...G....D...",
    "....G..D...."
  ];

  const drop = [
    "..LGL..",
    ".GWeEG.",
    "GWeEEEG",
    "GEEEEEG",
    "GEeEEdG",
    "DEEEEdD",
    ".DEEdD.",
    "..DDD.."
  ];

  function scene(f) {
    const sw = Math.round(Math.sin(f * Math.PI / 12));
    art(6, 3, chain, pal);
    px(11, 10, pal.L);
    px(12, 10, pal.G);
    art(8 + sw, 11, drop, pal);

    // 緑光の瞬きとチェーンのキラメキ
    const sp = f % 24;
    if (sp >= 4 && sp <= 14) {
      const gx = 10 + sw;
      const gy = 13;
      dot(gx, gy, "#ffffff");
      if (sp >= 7 && sp <= 11) {
        dot(gx - 1, gy, "#b8ffd4");
        dot(gx + 1, gy, "#b8ffd4");
        dot(gx, gy - 1, "#b8ffd4");
        dot(gx, gy + 1, "#b8ffd4");
      }
    }
    // チェーン上を走る金光
    const cx = 7 + (f % 10);
    if (cx <= 16) dot(cx, 3, "#ffffff");
    if (sp >= 16 && sp <= 21) dot(13 + sw, 16, "#b8ffd4");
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
return equip_emerald_pendant_8bit;
},
function(){
const equip_feather_hat_8bit = (() => {
  // 羽根付き帽子 12fps・48コマ
  const S = 24, N = 48;
  const K = "#192018";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    }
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
    L: "#4cc46e", G: "#268a4c", D: "#165432",
    B: "#7a4220", b: "#a86434",
    Y: "#f6c638", y: "#fff098",
    R: "#e2263c", r: "#ff6b78", m: "#9c1628", W: "#fff6ee"
  };

  const hat = [
    ".....LLLGG......",
    "....LLGGGGG.....",
    "...LLGGGGGGD....",
    "...LGGGGGGGD....",
    "..LGGGGGGGGGD...",
    "..bBBYYbBBBDD...",
    ".LLGGyYGGGGGDD..",
    "LLGGGGGGGGGGDDD.",
    "LGGGGGGGDDDDDD..",
    ".LDDDDDD........"
  ];
  const featherA = [
    "...rR.",
    "..rWR.",
    ".rRWRm",
    ".RWRm.",
    "RWRm..",
    "WRm...",
    "Rm...."
  ];
  const featherB = [
    "....rR",
    "...rWR",
    "..rWRm",
    ".rWRm.",
    "RWRm..",
    "WRm...",
    "Rm...."
  ];

  function scene(f) {
    const sw = Math.sin(f * Math.PI / 12);
    art(3, 9, hat, pal);
    // そよ風にふわりと揺れる赤い羽根
    art(14, 4, sw > 0 ? featherB : featherA, pal);
    if (sw > 0.6) dot(20, 3, pal.r);
    else if (sw < -0.6) dot(16, 4, pal.W);

    // バックルと羽根のキラリ
    const p = f % 24;
    if (p >= 6 && p <= 11) dot(8, 14, "#ffffff");
    if (p >= 14 && p <= 19) dot(17, 6 + (p % 2), "#fff8f0");
    if (p < 4) dot(5, 16, "#88e69a");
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
return equip_feather_hat_8bit;
},
function(){
const tool_yellow_potion_8bit = (() => {
  // 黄色の活力薬 12fps・48コマ
  const S = 24, N = 48;
  const K = "#241e18";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    }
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
    C: "#b8743c", c: "#784420",
    G: "#dceeff", g: "#9bbbe0", W: "#ffffff",
    L: "#fff5a0", Y: "#ffda30", O: "#f29d14", D: "#c26c0c",
    P: "#fff2d0", p: "#d4b484", Z: "#e86418", T: "#8a4e24"
  };

  const bottle = [
    "...cCCc...",
    "...cCCc...",
    "..GWggWG..",
    "...gGGg...",
    "..GWggWG..",
    ".GWggggWG.",
    "GWLLLLYYGg",
    "GWYYYYYOYg",
    "GYYYYYOOYg",
    "GYYYYYOODg",
    "GYYYYOOODg",
    "gYYOOOOODg",
    ".gOOODDDg.",
    "..gDDDDg..",
    "...gggg..."
  ];

  // 整った四角い荷札と斜めの稲妻マーク
  const tag = [
    "PPPPP",
    "PPZPP",
    "PZZPP",
    "PPZPP",
    "pPPPp"
  ];

  function scene(f) {
    art(5, 4, bottle, pal);
    // 紐
    px(12, 8, pal.T);
    px(13, 9, pal.T);
    px(14, 10, pal.T);
    // 稲妻の札
    art(15, 10, tag, pal);
    // 札の上の稲妻（右上→中央→右下→下）
    px(18, 11, pal.Z);
    px(17, 11, pal.P);
    px(17, 12, pal.Z);
    px(16, 12, pal.Z);
    px(18, 12, pal.P);
    px(17, 13, pal.Z);
    px(18, 13, pal.Z);
    px(17, 14, pal.Z);

    // 液面のきらめき
    const sw = Math.floor(f / 8) % 2;
    dot(7 + sw, 10, pal.W);
    dot(8 + sw, 10, pal.L);

    // 元気よく昇る黄金の泡
    const b1 = f % 24;
    if (b1 < 18) {
      const by = 15 - Math.floor(b1 / 3);
      if (by >= 10) dot(9 + (b1 % 2), by, "#fffce0");
    }
    const b2 = (f + 12) % 24;
    if (b2 < 16) {
      const by = 15 - Math.floor(b2 / 3);
      if (by >= 10) dot(11, by, "#fff5a0");
    }

    if (f >= 20 && f <= 26) {
      dot(19, 8, "#fff5a0");
      dot(19, 9, "#ffda30");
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
return tool_yellow_potion_8bit;
},
function(){
const tool_purple_potion_8bit = (() => {
  // 紫の万能薬 12fps・48コマ
  const S = 24, N = 48;
  const K = "#241630";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    }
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
    W: "#ffffff", G: "#e4ecff", g: "#9fb2dc",
    S: "#d498ff", s: "#8d3ee0", d: "#561c96",
    P: "#bc56ff", p: "#ffa8ff", M: "#7a24c4", D: "#4c147a",
    Y: "#fff29a"
  };

  const bottle = [
    ".......s.......",
    "......SsS......",
    "......sSd......",
    ".....GWggG.....",
    "......gGg......",
    "....GGWgGGG....",
    "GGGGGWpPPGGGGGg",
    ".GGGWpPPPPpGGg.",
    "..GGWPPWPPPPg..",
    "...GGPPMPPPD...",
    "..GGPPMMMPDDD..",
    "..GPMMM.MMMDD..",
    ".GPMMM...MMMDD.",
    ".GPMM.....MMDg.",
    ".gDD.......DDg."
  ];

  function scene(f) {
    art(4, 4, bottle, pal);

    // 瓶の中央で神秘的に脈打つ星光
    const glow = Math.sin(f * Math.PI / 12) > 0.15;
    if (glow) {
      dot(11, 12, "#ffffff");
      dot(10, 12, "#ffbdff");
      dot(12, 12, "#ffbdff");
    }

    // 周囲を舞う小さな光の星
    const orbit = [
      [2, 9], [3, 16], [20, 8], [20, 16], [6, 4], [17, 4]
    ];
    for (let i = 0; i < 3; i++) {
      const idx = (Math.floor(f / 6) + i * 2) % orbit.length;
      const [sx, sy] = orbit[idx];
      const by = sy + (f % 6 < 3 ? 0 : -1);
      dot(sx, by, i === 0 ? pal.W : (i === 1 ? pal.Y : "#e2aaff"));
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
return tool_purple_potion_8bit;
},
function(){
const tool_bomb_round_8bit = (() => {
  // 丸い黒爆弾 12fps・48コマ
  const S = 24, N = 48;
  const K = "#12101a";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    }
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
    W: "#eaf2ff", L: "#8d9ec2", M: "#546282", D: "#323952",
    C: "#7c8aa8", c: "#454e68",
    F: "#a66c3c", f: "#6a4020",
    R: "#ff4c18", O: "#ffa61c", Y: "#fff48a"
  };

  const bombNormal = [
    "...LCCCc...",
    "..LLMMMMD..",
    ".LWLMMMMMD.",
    "LWLLMMMMMDD",
    "LLMMMMMMMDD",
    "MMMMMMMMDDD",
    "MMMMMMMMDDD",
    "MMMMMMMDDDD",
    ".MMMMMDDDD.",
    "..MMMDDDD..",
    "...DDDDD..."
  ];
  const bombPuff = [
    "....LCCCc...",
    "..LLLMMMMD..",
    ".LWLLMMMMMD.",
    "LWLLLMMMMMDD",
    "LLMMMMMMMMDD",
    "MMMMMMMMMMDD",
    "MMMMMMMMMDDD",
    ".MMMMMMMDDD.",
    "..MMMMDDDD..",
    "...DDDDDD..."
  ];

  function scene(f) {
    const puff = (f >= 18 && f < 24) || (f >= 42 && f < 46);
    const sway = (puff && f % 2 === 0) ? 1 : 0;

    // 導火線
    px(11, 8, pal.f);
    px(12, 7, pal.F);
    px(13, 6, pal.F);
    px(14, 5, pal.f);

    // 爆弾本体（ぷっくり揺れる）
    if (puff) {
      art(4, 10, bombPuff, pal);
      if (sway) dot(15, 13, pal.O);
    } else {
      art(5, 9, bombNormal, pal);
    }

    // 弾ける橙色の火花
    const sx = 16, sy = 5;
    const sp = f % 6;
    dot(sx, sy, sp < 3 ? "#ffffff" : pal.Y);
    dot(sx - 1, sy, pal.O);
    dot(sx + 1, sy, sp % 2 === 0 ? pal.Y : pal.R);
    dot(sx, sy - 1, sp < 2 ? pal.Y : pal.O);
    dot(sx, sy + 1, pal.O);
    if (sp === 0 || sp === 1) {
      dot(sx + 2, sy - 2, pal.Y);
      dot(sx - 2, sy - 2, pal.R);
      dot(sx + 2, sy + 2, pal.O);
    } else if (sp === 2 || sp === 3) {
      dot(sx + 3, sy - 1, pal.R);
      dot(sx + 1, sy - 3, pal.O);
      dot(sx + 3, sy + 1, pal.Y);
    } else {
      dot(sx + 2, sy - 1, pal.O);
      dot(sx - 1, sy - 3, pal.Y);
      dot(sx + 2, sy + 2, pal.R);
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
return tool_bomb_round_8bit;
},
function(){
const tool_rope_coil_8bit = (() => {
  // 冒険ロープ 12fps・36コマ
  const S = 24, N = 36;
  const K = "#261810";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    }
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
    L: "#f6dba4", R: "#d4a460", D: "#966630", H: "#4a2c14",
    W: "#f2f8ff", S: "#b8c8e2", s: "#6c7e9e"
  };

  const coil = [
    "...LRDRLRDR...",
    ".LRDHHHHHHDRL.",
    "LRDHHDRRRHHDLR",
    "DRLRDRLRDRLRDD",
    "LRDRLRDRLRDRLD",
    "DRLRDRLRDRLRDD",
    "LRDRLRDRLRDRLD",
    ".DRLRDRLRDRLD.",
    "..DDDDDDDDDD.."
  ];

  // 上向きに弧を描くシャープな金属フック
  const hook = [
    "..WSS.",
    ".WS.sS",
    ".SS..s",
    "..s...",
    "..s...",
    ".LR...",
    ".DR..."
  ];

  function scene(f) {
    const sway = Math.round(Math.sin(f * Math.PI / 9) * 0.6);
    art(4, 11, coil, pal);
    art(13 + sway, 4, hook, pal);
    px(15, 11, pal.L);
    px(15, 10, pal.R);

    // 縄目の陰影にそよぐ微妙なハイライト
    const wave = f % 18;
    if (wave < 12) {
      const rx = 5 + wave;
      if (rx <= 15) dot(rx, 15, "#ffeec2");
    }

    // 金属フックがキラリと光る
    const gPhase = f % 24;
    if (gPhase >= 6 && gPhase <= 12) {
      dot(15 + sway, 4, "#ffffff");
      if (gPhase >= 8 && gPhase <= 10) {
        dot(14 + sway, 4, "#d8eeff");
        dot(16 + sway, 4, "#d8eeff");
        dot(15 + sway, 3, "#d8eeff");
        dot(15 + sway, 5, "#d8eeff");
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
return tool_rope_coil_8bit;
}
]);
