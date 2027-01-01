window.pixelBatch("9471-8bit",[
function(){
const equip_knight_armor_silver_8bit = (() => {
  // 白銀のプレート鎧 12fps・36コマ
  const S = 24, N = 36;
  const K = "#181d30";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    W: "#ffffff", L: "#e0eeff", s: "#a8c0e0", m: "#6c84ab",
    d: "#3e4f70", G: "#f2ba30", g: "#a36814", y: "#fff099",
    b: "#2c5ab8", B: "#5989e8", D: "#1a3573"
  };
  let g, post;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }
  function art(x, y, rows) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) {
        const ch = r[i];
        if (ch !== "." && P[ch]) px(x + i, y + j, P[ch]);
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
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const armor = [
    "..LLs.ddGGdd.sLL..",
    ".LWLLsLssssLsLLWL.",
    "LLWLLsLGGyGLsLLWLL",
    "LsssLsLsGGsLsLsssL",
    "msmsmdLLGGLLdmsmsm",
    "dmmmd.LLGGLL.dmmmd",
    ".ddd..sLssLs..ddd.",
    "......msGGsm......",
    ".....dBBGGbbd.....",
    ".....dGGGGGGd.....",
    "....sLdbBBbdLs....",
    "....sLdbGGbdLs....",
    "...mmdDbGGbDdmm...",
    "...dddDbBbbDddd...",
    "......DDbbDD......",
    ".......DbbD......."
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    art(3, 4, armor);

    // 胸板と肩当てを斜めに滑る白銀光沢
    const band = (f % 24) - 4;
    for (let y = 4; y <= 17; y++) {
      for (let x = 3; x <= 20; x++) {
        const cur = g[y * S + x];
        if (!cur || cur === P.b || cur === P.D || cur === P.B) continue;
        const d = (x + y) - (band + 14);
        if (d === 0) px(x, y, P.W);
        else if (d === 1 && cur !== P.G && cur !== P.g) px(x, y, P.L);
      }
    }
    // 金の十字を綺麗に保持
    px(11, 6, P.y); px(12, 6, P.G);
    px(10, 7, P.G); px(11, 7, P.y); px(12, 7, P.G); px(13, 7, P.g);
    px(11, 8, P.G); px(12, 8, P.g);

    // 肩当て・胸のキラリ
    if (f % 24 >= 8 && f % 24 <= 12) dot(5, 6, P.W);
    if (f % 24 >= 14 && f % 24 <= 18) dot(11, 7, P.W);

    flush();
    return canvas;
  };
})();
return equip_knight_armor_silver_8bit;
},
function(){
const equip_hooded_cloak_green_8bit = (() => {
  // 森のフードマント 12fps・48コマ
  const S = 24, N = 48;
  const K = "#121f18";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    L: "#5cb86c", m: "#2e8049", d: "#1c5232", i: "#0b1a14",
    G: "#f0be38", y: "#fff099", g: "#a36e14"
  };
  let g, post;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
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
    "......LLLLm.....",
    ".....LLmmmmd....",
    "....LLmmiimmd...",
    "...LLmmiiiimmd..",
    "...Lmmmiiiimmd..",
    "..LLmmdiiiidmd..",
    "..LmmddGGyGdmdd.",
    ".LLmmdmLGGmmLmdd",
    ".LmmmdmLmmmLmmdd",
    ".LmmddmLmmmLmmd.",
    "LLmmddmLmmmLmmd.",
    "LmmmddmLmmmLmmd.",
    "LmmdddmLmmLLmmd.",
    "mmmd.dmmdd.dmmd.",
    "dmd..ddd...ddd.."
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];

    // 裾が森の風にふわりと波打つ
    for (let j = 0; j < rows.length; j++) {
      const wave = j < 7 ? 0 : Math.round(Math.sin(f * Math.PI * 2 / 24 - j * 0.45) * (j - 6) * 0.14);
      const r = rows[j];
      for (let i = 0; i < r.length; i++) {
        const ch = r[i];
        if (ch !== "." && P[ch]) px(4 + i + wave, 4 + j, P[ch]);
      }
    }
    // 金の葉型留め具を中央で安定させる
    px(10, 10, P.G); px(11, 10, P.y); px(12, 10, P.G);
    px(11, 11, P.g);
    if (f % 24 >= 8 && f % 24 <= 12) dot(11, 10, "#ffffff");

    // 舞い散る小さな葉の光粒
    const lf = f % 48;
    if (lf >= 10 && lf <= 28) {
      const t = lf - 10;
      dot(3 + Math.floor(t / 4), 10 + Math.floor(t / 2.5), t % 6 < 3 ? P.L : P.y);
    }

    flush();
    return canvas;
  };
})();
return equip_hooded_cloak_green_8bit;
},
function(){
const equip_winged_boots_8bit = (() => {
  // 羽根の靴 12fps・24コマ
  const S = 24, N = 24;
  const K = "#1c2238";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    W: "#ffffff", L: "#e6eefc", s: "#a3b8db", d: "#6f86ad",
    G: "#f2be38", g: "#a66e16", b: "#8a5c3c", D: "#543521",
    w: "#b8d7ff", c: "#6b9be0"
  };
  let g, post;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }
  function art(x, y, rows) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) {
        const ch = r[i];
        if (ch !== "." && P[ch]) px(x + i, y + j, P[ch]);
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
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  function drawBoot(bx, by) {
    // 履き口の金の縁
    art(bx, by, [
      "GGGGG",
      "LWLss",
      "WLLs.",
      "GGgW.",
      "LLWWLWL",
      "ssLLWWL",
      "bDDDDDD"
    ]);
    // 靴の輪郭と区切り
    px(bx + 4, by + 3, K);
    px(bx + 5, by + 3, K);
  }

  const wingUp = [
    "WW...",
    "WwW..",
    "cWwW.",
    ".cwwW",
    "..c.."
  ];
  const wingMid = [
    "WWw..",
    "cWWw.",
    ".ccwW",
    "..c.."
  ];
  const wingDown = [
    "..c..",
    ".cwwW",
    "cwWW.",
    "WW..."
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];

    const ph = f % 12;
    const flap = ph < 3 ? 0 : ph < 6 ? 1 : ph < 9 ? 2 : 1;
    const bob1 = flap === 2 ? 0 : flap === 1 ? 1 : 2;
    const bob2 = flap === 0 ? 0 : flap === 1 ? 1 : 2;
    const wArt = flap === 0 ? wingUp : flap === 1 ? wingMid : wingDown;
    const wArt2 = flap === 2 ? wingUp : flap === 1 ? wingMid : wingDown;

    // 奥の左靴と翼
    drawBoot(8, 3 + bob1);
    art(3, 3 + bob1 + (flap === 2 ? 2 : flap === 1 ? 1 : 0), wArt);

    // 2足の間に濃い境界線を入れて独立感を確保
    for (let x = 8; x <= 18; x++) px(x, 10 + Math.min(bob1, bob2), K);

    // 手前の右靴と翼
    drawBoot(12, 11 + bob2);
    art(7, 11 + bob2 + (flap === 0 ? 2 : flap === 1 ? 1 : 0), wArt2);

    // 風の軌跡と光粒
    const sp = f % 12;
    dot(2 + Math.floor(sp / 4), 8 + (sp % 3), P.w);
    dot(6 + Math.floor(sp / 3), 18 - (sp % 2), P.W);
    if (flap === 0) dot(4, 2, P.w);

    flush();
    return canvas;
  };
})();
return equip_winged_boots_8bit;
},
function(){
const equip_ruby_amulet_8bit = (() => {
  // 紅玉のアミュレット 12fps・36コマ
  const S = 24, N = 36;
  const K = "#261218";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    G: "#f2ba30", y: "#fff099", g: "#a66814",
    r: "#d91d3d", R: "#ff4d6a", p: "#ff99ab", W: "#fff0f3",
    d: "#800d26"
  };
  let g, post;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }
  function art(x, y, rows) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) {
        const ch = r[i];
        if (ch !== "." && P[ch]) px(x + i, y + j, P[ch]);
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
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const amulet = [
    "...GyyGGyyG..",
    "..G........G.",
    "..gG......Gg.",
    "...gG....Gg..",
    "....gG..Gg...",
    ".....GGyG....",
    "....gGyyGg...",
    "..gGrrpRrrGg.",
    ".gGpWRRRRrGg.",
    ".GyRpRRRRrdg.",
    "gGyRrrrrrrdgG",
    ".Gyrrrrrrrrg.",
    ".gGRrrrrrddg.",
    "..gGrrrddGg..",
    "...gGddGGg...",
    ".....GGG.....",
    "......g......"
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    art(5, 3, amulet);

    // ルビーの奥から赤い光がぽわっと脈打つ
    const pulse = (Math.sin(f * Math.PI * 2 / 18) + 1) * 0.5;
    if (pulse > 0.3) {
      px(10, 12, P.R); px(11, 12, P.p); px(12, 12, P.R);
      px(10, 13, P.R); px(11, 13, P.R); px(12, 13, P.r);
    }
    if (pulse > 0.65) {
      px(9, 11, P.W); px(10, 11, P.W);
      px(11, 12, P.W); px(12, 13, P.p);
      dot(11, 12, "#ffffff");
    }

    // 宝石内部を斜めに走る光沢
    const sh = f % 24;
    if (sh < 10) {
      const k = sh;
      if (k >= 1 && k <= 6) {
        const sx = 8 + k;
        const sy = 15 - k;
        if (sx >= 9 && sx <= 14 && sy >= 10 && sy <= 15) px(sx, sy, "#ffffff");
      }
    }

    // 金枠のきらめき
    if (f % 18 >= 4 && f % 18 <= 9) dot(8, 10, "#ffffff");
    if (f % 36 >= 18 && f % 36 <= 25) {
      dot(15, 16, P.y);
      dot(11, 8, "#ffffff");
    }

    flush();
    return canvas;
  };
})();
return equip_ruby_amulet_8bit;
},
function(){
const equip_iron_helmet_horn_8bit = (() => {
  // 角付きの兜 12fps・36コマ
  const S = 24, N = 36;
  const K = "#191829";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    W: "#ffffff", L: "#c4d8f2", s: "#7d93b5", d: "#455470",
    h: "#f2ebd9", c: "#d9ccb0", b: "#9e8b6f", G: "#edb634",
    g: "#a66c16"
  };
  let g, post;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }
  function art(x, y, rows) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) {
        const ch = r[i];
        if (ch !== "." && P[ch]) px(x + i, y + j, P[ch]);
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
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const helm = [
    ".W..............W.",
    "Wch............hcW",
    "hcb............bch",
    "hcb...sLLLs....bch",
    ".hcb.sLLWLLs..bch.",
    ".hcbmLLdGdsLmbch..",
    "..hcLLsdGdsLLch...",
    "..bGLLsdGdsLLGb...",
    "..dLLLsdGdsLLLd...",
    "...sGdsdGdsdGs....",
    "...ddddGGGdddd....",
    "...dLLsGsGsLLd....",
    "...dLsd...dsLd....",
    "...ddd.....ddd...."
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    // 力強くわずかに揺れる
    const sway = Math.sin(f * Math.PI * 2 / 36);
    const hy = 5 + (sway > 0.55 ? 0 : sway < -0.55 ? 1 : 0);
    art(3, hy, helm);

    // 金属の鉢を滑る光沢
    const band = (f % 24) - 2;
    for (let y = hy + 3; y <= hy + 10; y++) {
      const x = 6 + Math.floor(band * 0.65) - Math.floor((y - hy) * 0.2);
      if (x >= 7 && x <= 16 && g[y * S + x] === P.L) {
        px(x, y, P.W);
      } else if (x >= 7 && x <= 16 && g[y * S + x] === P.s) {
        px(x, y, P.L);
      }
    }

    // 右角先端や鉢のきらめき
    if (f % 18 >= 5 && f % 18 <= 9) {
      dot(10, hy + 4, P.W);
    }
    if (f % 36 >= 20 && f % 36 <= 24) {
      dot(19, hy, P.W);
    }

    flush();
    return canvas;
  };
})();
return equip_iron_helmet_horn_8bit;
},
function(){
const equip_ninja_scarf_8bit = (() => {
  // 赤い忍びマフラー 12fps・24コマ
  const S = 24, N = 24;
  const K = "#240d15";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    L: "#ff5c6c", r: "#d42236", d: "#8a1224", v: "#590b18",
    h: "#ff9ca6"
  };
  let g, post;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }
  function art(x, y, rows) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) {
        const ch = r[i];
        if (ch !== "." && P[ch]) px(x + i, y + j, P[ch]);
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
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const collar = [
    ".LLrrrrLL",
    "Lrvvvvvrr",
    "rLLrrrrrL",
    "drrLLLLrd",
    "drrrdddrr",
    ".ddddddd."
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    art(3, 6, collar);

    const ph = f * Math.PI * 2 / 12;
    // 上側の長い裾（太めになめらか接続）
    for (let i = 0; i < 11; i++) {
      const x = 10 + i;
      const amp = 0.45 + i * 0.13;
      const y = 7 + Math.round(Math.sin(ph - i * 0.6) * amp);
      px(x, y, i < 3 ? P.L : i % 4 === 0 ? P.h : P.r);
      px(x, y + 1, i > 8 ? P.d : P.r);
      if (i < 8) px(x, y + 2, P.d);
      if (i < 3) px(x, y + 3, P.v);
    }
    // 下側の裾（勢いよくうねる）
    for (let i = 0; i < 10; i++) {
      const x = 9 + i;
      const amp = 0.4 + i * 0.14;
      const y = 11 + Math.round(Math.sin(ph - i * 0.68 - 1.2) * amp) + Math.floor(i * 0.38);
      px(x, y, i < 4 ? P.L : P.r);
      px(x, y + 1, i > 6 ? P.v : P.d);
      if (i < 5) px(x, y + 2, P.v);
    }
    // 結び目の立体感
    px(10, 8, P.h); px(11, 8, P.L);
    px(10, 9, P.r); px(11, 9, P.d);

    const wf = f % 12;
    if (wf < 6) dot(16 + Math.floor(wf / 2), 5, P.h);
    if (wf >= 6) dot(15 + Math.floor((wf - 6) / 2), 18, P.L);

    flush();
    return canvas;
  };
})();
return equip_ninja_scarf_8bit;
},
function(){
const tool_elixir_gold_8bit = (() => {
  // 黄金の霊薬 12fps・48コマ
  const S = 24, N = 48;
  const K = "#24192c";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    W: "#ffffff", L: "#d9f0ff", s: "#7aa0cc",
    c: "#b87c4a", C: "#784926", r: "#d92b3a",
    G: "#ffbe24", y: "#fff07a", Y: "#fffbd1", d: "#c97810",
    w: "#eef5ff", a: "#8da9cc"
  };
  let g, post;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }
  function art(x, y, rows) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) {
        const ch = r[i];
        if (ch !== "." && P[ch]) px(x + i, y + j, P[ch]);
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
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const bottle = [
    "......cCc.....",
    "......cCc.....",
    ".....LsWss....",
    "......rGr.....",
    ".....LsWss....",
    "...LLWLLLsL...",
    "..LWLLLLLLLs..",
    ".LWyyYYYYGGGs.",
    ".LWyyGGGGGGds.",
    ".LLGGyGGGGGds.",
    ".LsGGGGGGGGds.",
    "..sGGGGGGdds..",
    "...ssddddss...",
    "....ssssss...."
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    art(5, 5, bottle);

    // 上向きに可愛く開いた羽根飾り
    const flap = Math.sin(f * Math.PI * 2 / 24) > 0.35 ? 0 : 1;
    // 左羽根
    px(4, 5 + flap, P.W); px(5, 5 + flap, P.W);
    px(5, 6 + flap, P.W); px(6, 6 + flap, P.w); px(7, 7 + flap, P.w);
    px(6, 7 + flap, P.a); px(7, 8, P.a); px(8, 8, P.w); px(9, 8, P.a);
    px(8, 9, P.a);
    // 右羽根
    px(19, 5 + flap, P.W); px(18, 5 + flap, P.W);
    px(18, 6 + flap, P.W); px(17, 6 + flap, P.w); px(16, 7 + flap, P.w);
    px(17, 7 + flap, P.a); px(16, 8, P.a); px(15, 8, P.w); px(14, 8, P.a);
    px(15, 9, P.a);

    // 黄金液の中のきらめき泡
    const b1 = f % 24;
    if (b1 < 18) px(10, 16 - Math.floor(b1 / 4), P.Y);
    const b2 = (f + 12) % 24;
    if (b2 < 16) px(13, 15 - Math.floor(b2 / 4), P.y);

    const gl = Math.sin(f * Math.PI * 2 / 16) > 0;
    px(9, 12, gl ? P.W : P.Y);
    px(10, 12, gl ? P.Y : P.y);
    px(11, 13, gl ? P.Y : P.G);

    // 舞い昇る星光
    const s1 = f % 24;
    dot(6, 11 - Math.floor(s1 / 4), s1 % 6 < 3 ? P.Y : P.y);
    const s2 = (f + 12) % 24;
    dot(18, 11 - Math.floor(s2 / 4), s2 % 6 < 3 ? P.W : P.y);

    flush();
    return canvas;
  };
})();
return tool_elixir_gold_8bit;
},
function(){
const tool_mana_crystal_8bit = (() => {
  // 魔力結晶石 12fps・48コマ
  const S = 24, N = 48;
  const K = "#11193b";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    W: "#ffffff", c: "#b8f2ff", L: "#6ed8ff", m: "#289df5",
    d: "#185ec2", D: "#0e3785"
  };
  let g, post;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }
  function art(x, y, rows) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) {
        const ch = r[i];
        if (ch !== "." && P[ch]) px(x + i, y + j, P[ch]);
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
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const crystal = [
    "....LL....",
    "...LcWm...",
    "..LcLLmm..",
    "..LLmmmd..",
    ".LLmLLmmd.",
    ".LmmLLmdd.",
    "LmmLLLLmdd",
    "LmmLLLLmdD",
    "mmLmmmmddD",
    ".mmmmmddD.",
    ".dmmmdddD.",
    "..dmdddD..",
    "..dmdDD...",
    "...dDD....",
    "...DD....."
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    const bob = Math.sin(f * Math.PI * 2 / 48);
    const cy = 4 + (bob > 0.35 ? 0 : bob < -0.35 ? 2 : 1);
    art(7, cy, crystal);

    // 結晶を走る青い閃光パルス
    const gl = f % 24;
    if (gl >= 4 && gl <= 12) {
      const sy = cy + (gl - 4);
      if (sy >= cy + 1 && sy <= cy + 11) {
        px(10, sy, P.W);
        px(11, sy, P.c);
        px(12, sy, P.L);
      }
    }

    // 左右に浮遊する2つの小結晶（逆位相で上下）
    const sy1 = 8 + (bob > 0 ? 1 : 0);
    px(4, sy1, P.c); px(3, sy1 + 1, P.L); px(4, sy1 + 1, P.m); px(5, sy1 + 1, P.d); px(4, sy1 + 2, P.D);

    const sy2 = 13 + (bob > 0 ? -1 : 0);
    px(19, sy2, P.c); px(18, sy2 + 1, P.L); px(19, sy2 + 1, P.m); px(20, sy2 + 1, P.d); px(19, sy2 + 2, P.D);

    // 外を瞬くマナの光粒
    if (f % 16 < 8) dot(11, cy - 1, P.W);
    if ((f + 8) % 16 < 8) dot(17, cy + 2, P.c);
    if ((f + 4) % 24 < 10) dot(6, cy + 12, P.L);

    flush();
    return canvas;
  };
})();
return tool_mana_crystal_8bit;
},
function(){
const tool_iron_key_8bit = (() => {
  // 古い鉄の鍵 12fps・36コマ
  const S = 24, N = 36;
  const K = "#171521";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    W: "#eef2ff", L: "#b0b8d1", m: "#73798f", d: "#45495c",
    r: "#8a6856"
  };
  let g, post;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }
  function art(x, y, rows) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) {
        const ch = r[i];
        if (ch !== "." && P[ch]) px(x + i, y + j, P[ch]);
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
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const keyArt = [
    "..............Lm..",
    ".............Lmd..",
    "............Lmmd..",
    "...........Lmmdmd.",
    "..........Lmd.mmd.",
    ".........Lmd..d.d.",
    "........Lmd.......",
    ".......Lmd........",
    "......Lmd.........",
    "...LLmmd..........",
    "..Lmmrmd..........",
    ".Lm....md.........",
    ".Lm....md.........",
    ".Lmd..dmd.........",
    ".Lmmrmmd..........",
    "..Lmmd............",
    "...dd............."
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    const bob = Math.sin(f * Math.PI * 2 / 36) > 0.45 ? 0 : 1;
    const ky = 3 + bob;
    art(3, ky, keyArt);

    const p = Math.floor((f % 24) / 2);
    if (p >= 0 && p <= 9) {
      const gx = 8 + p;
      const gy = ky + 10 - p;
      if (g[gy * S + gx]) {
        px(gx, gy, P.W);
        if (g[(gy + 1) * S + gx]) px(gx, gy + 1, P.L);
      }
    }
    if (f % 18 >= 12 && f % 18 <= 16) {
      dot(18, ky + 3, P.W);
      if (f % 18 === 14) {
        dot(17, ky + 3, P.L); dot(19, ky + 3, P.L);
      }
    }

    flush();
    return canvas;
  };
})();
return tool_iron_key_8bit;
},
function(){
const tool_treasure_map_roll_8bit = (() => {
  // 巻いた宝の地図 12fps・48コマ
  const S = 24, N = 48;
  const K = "#261812";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    W: "#fff5d6", L: "#f5dba8", m: "#d9b078", d: "#9c7040",
    i: "#5c3b20", r: "#d92b3a", R: "#ff6b72", D: "#8c1422",
    x: "#b82525"
  };
  let g, post;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }
  function art(x, y, rows) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) {
        const ch = r[i];
        if (ch !== "." && P[ch]) px(x + i, y + j, P[ch]);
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
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  // 平行な筒状の巻き羊皮紙＋赤いリボン帯＋右下の×印が覗く紙端
  const scroll = [
    "............mLLmm.",
    "...........LLmLid.",
    "..........LLmmmid.",
    ".........LLmmmmmdd",
    "........LLmmmmmdd.",
    ".......LLrDmmmdd..",
    "......LLRrrDmdd...",
    ".....LLmRrrDmd....",
    "....LLmmmrrDmdL...",
    "...LLmmmmrDmLmxd..",
    "..LLmmmmmddLmmmd..",
    ".LLmmmmmd..dLxmxd.",
    "Lmimmmdd....dmmm..",
    "Lmiimdd......dd...",
    ".Lmddd............"
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    art(3, 5, scroll);

    // 赤いリボンの蝶結びループとそよ風に揺れる端
    const flutter = Math.sin(f * Math.PI * 2 / 24) > 0.25 ? 1 : 0;
    // 左ループ
    px(7, 7, P.R); px(8, 7, P.R); px(8, 8, P.r);
    // 右ループ
    px(10, 8, P.R); px(11, 8, P.R); px(11, 9, P.D);
    // 結び目中心
    px(9, 8, P.R); px(10, 9, P.r);
    // 左へ揺れるリボン端
    px(6, 8 + flutter, P.r); px(5, 9 + flutter, P.D);
    // 右上へ揺れるリボン端
    px(11, 6 + (flutter ? 0 : 1), P.R); px(12, 6, P.r);

    // 羊皮紙の光沢と宝の印のきらめき
    const t = f % 24;
    if (t >= 3 && t <= 9) {
      px(14 - Math.floor((t - 3) * 0.7), 7 + Math.floor((t - 3) * 0.7), P.W);
    }
    if (f % 16 >= 6 && f % 16 <= 10) {
      dot(16, 15, P.W);
    }
    if (f % 32 >= 18 && f % 32 <= 23) {
      dot(18, 4, P.W);
    }

    flush();
    return canvas;
  };
})();
return tool_treasure_map_roll_8bit;
}
]);
