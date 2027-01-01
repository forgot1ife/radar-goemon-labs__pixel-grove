window.pixelBatch("8861-8bit",[
function(){
const mon_ghost_lantern_8bit = (() => {
  // 提灯おばけ小　12fps・48コマ
  const S = 24, N = 48;
  const K = "#241724";
  const PAL = {
    B: "#7a5332", b: "#4f311c",
    U: "#d69a4e", u: "#9e6728", d: "#5e3816",
    W: "#fffaf0", P: "#ede1cf", p: "#cbb9a8", c: "#ab968a",
    M: "#361220", m: "#6b1f32",
    T: "#ff4f5e", t: "#d42436", h: "#ffa6b0",
    Y: "#f7c443", E: "#1d1222", H: "#ffffff",
    G: "#ffe28a", g: "#a6e6ff"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let grid = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) grid[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function art(ox, oy, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== "." && PAL[ch]) px(ox + i, oy + j, PAL[ch]);
      }
    });
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = grid.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const bodyRows = [
    ".....bBBBBb.....",
    "...dUUUUUUUUd...",
    "..cPPWWWWWWPPc..",
    ".cPPWWWWWWWWPPc.",
    ".pPPWWWWWWWWPPp.",
    "cPPWWWWWWWWWWPPc",
    "pPPWWWWWWWWWWPPp",
    "pPMMMMMMMMMMMMPp",
    "cPMMmmmmmmmmMMPc",
    "pPMMmmmmmmmmMMPp",
    ".pPMMMMMMMMMMPp.",
    ".cPPWWWWWWWWPPc.",
    "..pPPWWWWWWPPp..",
    "...dUUUUUUUUd..."
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    grid = new Array(S * S).fill("");
    post = [];
    const ph = (f / N) * Math.PI * 2;
    const dy = Math.round(Math.sin(ph));
    const tx = Math.round(Math.sin(ph * 2));
    const bx = 4, by = 4 + dy;

    art(bx, by, bodyRows);

    // 提灯の横筋（丸みを強調）
    for (let x = bx + 2; x <= bx + 13; x++) {
      if (x <= bx + 5 || x >= bx + 10) px(x, by + 4, PAL.p);
    }

    // 大きな丸い一つ目（時々ぱちっとまばたき）
    const blink = f === 20 || f === 21 || f === 22;
    const ex = bx + 6, ey = by + 3;
    if (blink) {
      for (let i = 0; i < 4; i++) px(ex + i, ey + 2, PAL.E);
    } else {
      art(ex, ey, [
        ".EE.",
        "EHWE",
        "EYYE",
        ".EE."
      ]);
      const look = Math.sin(ph) > 0.45 ? 1 : 0;
      px(ex + 1 + look, ey + 2, PAL.E);
      px(ex + 1, ey + 1, PAL.H);
    }

    // 頬のわずかな赤み（愛嬌）
    px(bx + 3, by + 6, PAL.h);
    px(bx + 12, by + 6, PAL.h);

    // ゆらめく赤い舌
    px(bx + 6, by + 8, PAL.T);
    px(bx + 7, by + 8, PAL.h);
    px(bx + 8, by + 8, PAL.T);
    px(bx + 9, by + 8, PAL.T);

    px(bx + 6 + (tx > 0 ? 1 : 0), by + 9, PAL.T);
    px(bx + 7 + (tx > 0 ? 1 : 0), by + 9, PAL.h);
    px(bx + 8 + (tx > 0 ? 1 : 0), by + 9, PAL.T);

    px(bx + 6 + tx, by + 10, PAL.t);
    px(bx + 7 + tx, by + 10, PAL.T);
    px(bx + 8 + tx, by + 10, PAL.t);

    px(bx + 6 + tx, by + 11, PAL.t);
    px(bx + 7 + tx, by + 11, PAL.T);
    px(bx + 7 + tx, by + 12, PAL.t);

    // 底の小さな房（舌と逆向きに軽く揺れる）
    const rx = -tx;
    px(bx + 7, by + 14, PAL.t);
    px(bx + 8, by + 14, PAL.t);
    px(bx + 7 + (rx > 0 ? 1 : 0), by + 15, PAL.T);
    px(bx + 8 + (rx < 0 ? -1 : 0), by + 15, PAL.t);

    // 漂う小さな人魂の光粒
    const wy = by + 7 - (f % 16 < 8 ? Math.floor((f % 16) / 2) : 4 - Math.floor(((f % 16) - 8) / 2));
    if (f % 12 < 10) {
      const wx = f % 24 < 12 ? 2 : 21;
      dot(wx, wy, f % 24 < 12 ? "#59b5ff" : PAL.G);
      if (f % 6 < 3) dot(wx, wy - 1, PAL.H);
    }

    flush();
    return canvas;
  };
})();
return mon_ghost_lantern_8bit;
},
function(){
const mon_crystal_crab_8bit = (() => {
  // 水晶ガニ　12fps・48コマ
  const S = 24, N = 48;
  const K = "#16162e";
  const PAL = {
    L: "#f5d4ff", V: "#c973ff", v: "#943be0", D: "#5c1d96",
    C: "#9ee2ff", B: "#45a4ed", b: "#246bc2", d: "#194387",
    M: "#c4ecff", E: "#141226", W: "#ffffff", R: "#ff9cc2"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let grid = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) grid[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function art(ox, oy, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== "." && PAL[ch]) px(ox + i, oy + j, PAL[ch]);
      }
    });
  }
  function star(x, y, c, full) {
    dot(x, y, c);
    if (full) {
      dot(x - 1, y, PAL.L);
      dot(x + 1, y, PAL.L);
      dot(x, y - 1, PAL.L);
      dot(x, y + 1, PAL.L);
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = grid.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const crystalRows = [
    ".....LV.....",
    "....LVvD....",
    ".L..LVvD..L.",
    "LVv.LVvD.vVD",
    "vVD.VVvD.vDD",
    ".vDDvvDDvD.."
  ];

  const shellRows = [
    "..CCCCCCCC..",
    ".CBBBBBBBBC.",
    "CBBbBBBBbBBC",
    "BBBBBBBBBBBB",
    "bBMMBMMBMMBb",
    ".dbMMMMMMbd.",
    "..dddddddd.."
  ];

  const clawOpenL = [
    ".CB.",
    "CB.b",
    "Bb.d",
    ".bb.",
    "..b."
  ];
  const clawShutL = [
    ".CC.",
    "CBBb",
    "CBbb",
    ".bb.",
    "..b."
  ];
  const clawOpenR = [
    ".BC.",
    "b.BC",
    "d.bB",
    ".bb.",
    ".b.."
  ];
  const clawShutR = [
    ".CC.",
    "bBBC",
    "bbBC",
    ".bb.",
    ".b.."
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    grid = new Array(S * S).fill("");
    post = [];
    const bob = (f >= 12 && f < 24) || (f >= 36 && f < 48) ? 1 : 0;
    const snapL = (f >= 6 && f < 14) || (f >= 30 && f < 36);
    const snapR = (f >= 18 && f < 26) || (f >= 30 && f < 36);
    const step = Math.floor(f / 6) % 2;

    // 脚（先に描く）
    const ly = 16;
    px(5, ly + step, PAL.b); px(4, ly + 1 + step, PAL.d); px(4, ly + 2, PAL.d);
    px(7, ly + 1, PAL.b); px(6, ly + 2, PAL.d);
    px(9, ly + 2, PAL.b); px(9, ly + 3 - step, PAL.d);

    px(18, ly + (1 - step), PAL.b); px(19, ly + 1 + (1 - step), PAL.d); px(19, ly + 2, PAL.d);
    px(16, ly + 1, PAL.b); px(17, ly + 2, PAL.d);
    px(14, ly + 2, PAL.b); px(14, ly + 3 - (1 - step), PAL.d);

    // 背中の紫水晶の結晶塊
    art(6, 4 + bob, crystalRows);

    // 青い丸甲羅
    art(6, 10 + bob, shellRows);

    // 結晶のきらめきスイープ
    const sw = (f % 24) - 4;
    for (let j = 0; j < 5; j++) {
      const x = 9 + sw - j;
      if (x >= 10 && x <= 13) px(x, 4 + bob + j, PAL.W);
    }

    // 愛嬌ある丸目と小さな口
    px(9, 12 + bob, PAL.E); px(9, 13 + bob, PAL.E); px(9, 12 + bob, PAL.E);
    px(14, 12 + bob, PAL.E); px(14, 13 + bob, PAL.E);
    px(9, 12 + bob, PAL.W);
    px(14, 12 + bob, PAL.W);
    px(8, 14 + bob, PAL.R);
    px(15, 14 + bob, PAL.R);
    px(11, 14 + bob, PAL.d);
    px(12, 14 + bob, PAL.d);

    // カチカチ鳴らす左右のハサミ
    art(3, 9 + bob + (snapL ? 1 : 0), snapL ? clawShutL : clawOpenL);
    art(17, 9 + bob + (snapR ? 1 : 0), snapR ? clawShutR : clawOpenR);

    // 結晶の上の小さな星光
    if (f >= 4 && f < 14) star(12, 3, PAL.W, f >= 7 && f < 11);
    if (f >= 26 && f < 36) star(6, 5, PAL.W, f >= 29 && f < 33);
    if (f >= 38 && f < 46) star(17, 5, PAL.W, f >= 40 && f < 44);

    flush();
    return canvas;
  };
})();
return mon_crystal_crab_8bit;
},
function(){
const mon_cloud_spirit_8bit = (() => {
  // 雲の精霊　12fps・48コマ
  const S = 24, N = 48;
  const K = "#233457";
  const PAL = {
    W: "#ffffff", C: "#e8f3ff", S: "#b3cff2", D: "#7aa0d6",
    E: "#1d2440", P: "#ff9bb8",
    B: "#4ec8ff", b: "#1d7ed9", H: "#d9f7ff"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let grid = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) grid[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function art(ox, oy, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== "." && PAL[ch]) px(ox + i, oy + j, PAL[ch]);
      }
    });
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = grid.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const cloudRows = [
    ".....WWWWWW.....",
    "...WWWWWWWWWW...",
    "..WWWWWWWWWWWW..",
    ".WWWWWWWWWWWWWW.",
    "WWWWWWWWWWWWWWCW",
    "WWWWWWWWWWWWWWCC",
    "CWWWWWWWWWWWWCSS",
    "CWWWWWWWWWWWWCSS",
    ".CSWWWWWWWWWWSS.",
    "..DSSSDSSSDSSD.."
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    grid = new Array(S * S).fill("");
    post = [];
    const ph = (f / N) * Math.PI * 2;
    const dy = Math.round(Math.sin(ph));
    const wave = Math.round(Math.sin(ph * 2));
    const bx = 4, by = 4 + dy;

    // 綿雲の本体
    art(bx, by, cloudRows);

    // 小さな手（左右でゆったりゆれる）
    px(bx - 1, by + 5 + (wave > 0 ? -1 : 0), PAL.W);
    px(bx - 1, by + 6 + (wave > 0 ? -1 : 0), PAL.C);
    px(bx + 16, by + 5 + (wave < 0 ? -1 : 0), PAL.W);
    px(bx + 16, by + 6 + (wave < 0 ? -1 : 0), PAL.S);

    // 優しい丸目と頬、小さな笑顔
    const blink = f === 28 || f === 29;
    if (blink) {
      px(bx + 5, by + 5, PAL.E); px(bx + 6, by + 5, PAL.E);
      px(bx + 9, by + 5, PAL.E); px(bx + 10, by + 5, PAL.E);
    } else {
      // すっきり丸い優しい目
      px(bx + 5, by + 4, PAL.E); px(bx + 5, by + 5, PAL.E);
      px(bx + 10, by + 4, PAL.E); px(bx + 10, by + 5, PAL.E);
    }
    px(bx + 3, by + 6, PAL.P); px(bx + 4, by + 6, PAL.P);
    px(bx + 11, by + 6, PAL.P); px(bx + 12, by + 6, PAL.P);
    px(bx + 7, by + 6, PAL.D);
    px(bx + 8, by + 6, PAL.D);
    px(bx + 6, by + 5, PAL.W);
    px(bx + 9, by + 5, PAL.W);

    // ぽたりと落ちる小さな光の雫（右寄り）
    const d1 = f % 24;
    const dx1 = 15;
    if (d1 < 5) {
      px(dx1, by + 10, PAL.B);
      px(dx1, by + 11, PAL.H);
    } else if (d1 < 18) {
      const yDrop = Math.min(20, by + 10 + Math.floor((d1 - 5) * 0.65));
      px(dx1, yDrop - 1, PAL.H);
      px(dx1, yDrop, PAL.B);
      if (yDrop <= 19) px(dx1, yDrop + 1, PAL.b);
    } else if (d1 < 22) {
      dot(dx1 - 1, 21, PAL.H);
      dot(dx1 + 1, 21, PAL.B);
    }

    // 左にも控えめな第2の小さな雫
    const d2 = (f + 12) % 24;
    const dx2 = 8;
    if (d2 >= 4 && d2 < 17) {
      const y2 = Math.min(20, by + 10 + Math.floor((d2 - 4) * 0.55));
      px(dx2, y2 - 1, PAL.H);
      px(dx2, y2, PAL.B);
    } else if (d2 >= 17 && d2 < 20) {
      dot(dx2, 20, PAL.H);
    }

    // 頭の小さなきらめき
    if (f % 16 < 6) {
      dot(17, by + 1, "#59b5ff");
      if (f % 16 >= 2 && f % 16 < 4) {
        dot(16, by + 1, PAL.W);
        dot(18, by + 1, PAL.W);
        dot(17, by, PAL.W);
        dot(17, by + 2, PAL.W);
      }
    }

    flush();
    return canvas;
  };
})();
return mon_cloud_spirit_8bit;
},
function(){
const mon_clockwork_knight_8bit = (() => {
  // ぜんまい騎士　12fps・36コマ
  const S = 24, N = 36;
  const K = "#1b1829";
  const PAL = {
    R: "#f04248", r: "#a81e2c", P: "#ff8f85",
    W: "#eff4ff", L: "#c4d1e6", M: "#8494b3", D: "#525f7d",
    G: "#ffd95c", g: "#d99820", b: "#945b10", H: "#fff6bd",
    V: "#161a2b", E: "#52f0ff", e: "#c4fcff"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let grid = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) grid[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function art(ox, oy, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== "." && PAL[ch]) px(ox + i, oy + j, PAL[ch]);
      }
    });
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = grid.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const headRows = [
    "..WLLLM..",
    ".WLLLLMD.",
    "WLgGLLMDD",
    "WVVVVVMD.",
    "WVVVVVMD.",
    ".DGGGGD.."
  ];
  const bodyRows = [
    ".WLLMDD.",
    "LLGGGMMD",
    "LLMgGMM.",
    ".DGGGGD."
  ];

  // ぜんまい鍵の回転4パターン（正面→斜め→真横→逆斜め）
  const keyWide = [
    ".HHH.",
    "Hg.gH",
    ".GGG.",
    "Gg.gG",
    ".bbb."
  ];
  const keyMid = [
    ".GG.",
    "HggG",
    ".gg.",
    "GgbG",
    ".bb."
  ];
  const keyMidB = [
    ".gg.",
    "GgbG",
    ".GG.",
    "HggH",
    ".bb."
  ];
  const keyEdge = [
    "H",
    "G",
    "g",
    "G",
    "b"
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    grid = new Array(S * S).fill("");
    post = [];
    const stepPhase = Math.floor(f / 9) % 4;
    const bob = stepPhase === 1 || stepPhase === 3 ? -1 : 0;
    const kx = 4, ky = 4 + bob;

    // 赤い羽根飾り（行進に合わせて弾む）
    const pShift = bob < 0 ? -1 : 0;
    art(kx + 4, ky + pShift, [
      ".PR..",
      "RRRR.",
      ".rR.."
    ]);

    // 背中の大きな金色のぜんまい鍵（くるくる回る）
    px(kx + 9, ky + 8, PAL.G);
    px(kx + 10, ky + 8, PAL.g);
    const spin = Math.floor(f / 3) % 4;
    if (spin === 0) art(kx + 11, ky + 6, keyWide);
    else if (spin === 1) art(kx + 11, ky + 6, keyMid);
    else if (spin === 2) art(kx + 12, ky + 6, keyEdge);
    else art(kx + 11, ky + 6, keyMidB);
    // ぜんまいの丸穴のアクセントを保つ
    if (spin === 0) {
      px(kx + 13, ky + 7, ""); // 穴
      grid[(ky + 7) * S + (kx + 13)] = "";
      grid[(ky + 9) * S + (kx + 13)] = "";
    }

    // 鋼と真鍮の丸みある兜
    art(kx + 1, ky + 2, headRows);

    // バイザー内の光るシアン目
    px(kx + 3, ky + 6, PAL.E);
    px(kx + 5, ky + 6, PAL.E);
    if (f % 18 === 0) {
      px(kx + 3, ky + 6, PAL.e);
      px(kx + 5, ky + 6, PAL.e);
    }

    // 胴体と真鍮の留め飾り
    art(kx + 1, ky + 8, bodyRows);

    // 腕（交互に小さく振る）
    const armL = stepPhase === 1 ? -1 : stepPhase === 3 ? 1 : 0;
    px(kx, ky + 9 + armL, PAL.G);
    px(kx, ky + 10 + armL, PAL.L);
    px(kx + 9, ky + 9 - armL, PAL.g);
    px(kx + 9, ky + 10 - armL, PAL.M);

    // ちょこちょこ歩く丸足（地面 y=17..18）
    const footL = stepPhase === 1 ? -1 : 0;
    const footR = stepPhase === 3 ? -1 : 0;
    px(kx + 2, 16 + footL, PAL.M); px(kx + 3, 16 + footL, PAL.L);
    px(kx + 1, 17 + footL, PAL.G); px(kx + 2, 17 + footL, PAL.G); px(kx + 3, 17 + footL, PAL.g);
    px(kx + 5, 16 + footR, PAL.D); px(kx + 6, 16 + footR, PAL.M);
    px(kx + 5, 17 + footR, PAL.g); px(kx + 6, 17 + footR, PAL.G); px(kx + 7, 17 + footR, PAL.b);

    // ぜんまいのきらめき
    if (f % 12 < 3) dot(kx + 13, ky + 5, PAL.H);

    flush();
    return canvas;
  };
})();
return mon_clockwork_knight_8bit;
},
function(){
const equip_bronze_sword_8bit = (() => {
  // 青銅の剣　12fps・48コマ
  const S = 24, N = 48;
  const K = "#261614";
  const PAL = {
    L: "#fff0c4", H: "#f5b06e", B: "#d47a38", b: "#9e4c1d", d: "#6b2e12",
    G: "#f5c84c", g: "#bd7d1a", y: "#fff5b8",
    W: "#7a4427", w: "#4f2714",
    S: "#ffffff"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let grid = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) grid[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function art(ox, oy, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== "." && PAL[ch]) px(ox + i, oy + j, PAL[ch]);
      }
    });
  }
  function star(x, y, full) {
    dot(x, y, PAL.S);
    if (full) {
      dot(x - 1, y, PAL.y); dot(x + 1, y, PAL.y);
      dot(x, y - 1, PAL.y); dot(x, y + 1, PAL.y);
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = grid.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  // 鋭い切っ先としっかりした鍔を持つ定番の青銅剣（16x16）
  const swordRows = [
    "..............LL",
    "............LLBL",
    "...........HHLBb",
    "..........HHLBb.",
    ".........HHLBb..",
    "........HHLBb...",
    ".......HHLBb....",
    "......HHLBb.....",
    "..gG.HHLBb......",
    "..GygHLBb.......",
    "...gGGGB........",
    "...wWGGg........",
    "..Ww..gGg.......",
    ".wW....gg.......",
    "yG..............",
    "Gg.............."
  ];

  const bladePts = [
    [9, 13], [10, 12], [11, 11], [12, 10], [13, 9],
    [14, 8], [15, 7], [16, 6], [17, 5], [18, 4]
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    grid = new Array(S * S).fill("");
    post = [];
    const ox = 4, oy = 4;

    art(ox, oy, swordRows);

    // 刀身の峰をシャープに、柄の革巻きも整える
    px(ox + 12, oy + 2, PAL.L);
    px(ox + 13, oy + 2, PAL.B);
    px(ox + 14, oy + 1, PAL.L);
    px(ox + 15, oy + 0, PAL.S);

    px(ox + 3, oy + 11, PAL.W); px(ox + 4, oy + 11, PAL.w);
    px(ox + 2, oy + 12, PAL.W); px(ox + 3, oy + 12, PAL.w);
    px(ox + 1, oy + 13, PAL.w); px(ox + 2, oy + 13, PAL.W);
    px(ox + 0, oy + 14, PAL.y); px(ox + 1, oy + 14, PAL.G);
    px(ox + 0, oy + 15, PAL.G); px(ox + 1, oy + 15, PAL.g);
    // 鍔の下側の自然なクロスガード形
    px(ox + 5, oy + 10, PAL.G); px(ox + 6, oy + 11, PAL.G);
    px(ox + 7, oy + 12, PAL.G); px(ox + 8, oy + 13, PAL.g);

    // 刀身のエッジを白い光沢がすっと走る
    const idx = Math.floor((f % 24) * 0.65) - 2;
    for (let k = 0; k < 3; k++) {
      const p = bladePts[idx + k];
      if (!p) continue;
      px(p[0], p[1], k === 1 ? PAL.S : PAL.L);
      if (k === 1) px(p[0] + 1, p[1] + 1, PAL.S);
    }

    // 切っ先の閃光（x=19, y=4 を中心に収めて 83% 以内に保つ）
    if (f >= 15 && f < 23) star(19, 4, f >= 17 && f < 21);
    if (f >= 39 && f < 47) star(19, 4, f >= 41 && f < 45);

    flush();
    return canvas;
  };
})();
return equip_bronze_sword_8bit;
},
function(){
const equip_steel_dagger_8bit = (() => {
  // 鋼の短剣　12fps・48コマ
  const S = 24, N = 48;
  const K = "#181d2b";
  const PAL = {
    W: "#ffffff", L: "#e6effc", M: "#b2c2db", m: "#7a8ba8", D: "#495670",
    G: "#99a7bd", g: "#5b6880",
    H: "#454a5c", h: "#292c3b",
    P: "#cfd9eb", C: "#b5ebff"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let grid = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) grid[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function art(ox, oy, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== "." && PAL[ch]) px(ox + i, oy + j, PAL[ch]);
      }
    });
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = grid.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const daggerRows = [
    "..............LLL",
    "............LLWML",
    "..........LLWMMm.",
    ".........LLWMMmD.",
    "........LLWMMmD..",
    ".......LLWMDmD...",
    "......LLWMDmD....",
    ".....LLWMDmD.....",
    "....LLWMDmD......",
    "..gGGLWMDmD......",
    "..GGgWMmDD.......",
    "...ggGmDD........",
    "...hHGggGG.......",
    "..Hh..gGGg.......",
    ".hH....gg........",
    "PP...............",
    "Pg..............."
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    grid = new Array(S * S).fill("");
    post = [];
    const bob = f >= 24 ? -1 : 0;
    const ox = 4, oy = 4 + bob;

    art(ox, oy, daggerRows);

    // 鍔と黒い柄を整理
    px(ox + 3, oy + 12, PAL.h); px(ox + 4, oy + 12, PAL.H);
    px(ox + 2, oy + 13, PAL.H); px(ox + 3, oy + 13, PAL.h);
    px(ox + 1, oy + 14, PAL.h); px(ox + 2, oy + 14, PAL.H);
    px(ox + 0, oy + 15, PAL.P); px(ox + 1, oy + 15, PAL.W);
    px(ox + 0, oy + 16, PAL.m); px(ox + 1, oy + 16, PAL.g);
    grid[(oy + 12) * S + (ox + 6)] = "";
    grid[(oy + 12) * S + (ox + 7)] = "";
    grid[(oy + 12) * S + (ox + 8)] = "";
    grid[(oy + 12) * S + (ox + 9)] = "";
    grid[(oy + 13) * S + (ox + 7)] = "";
    grid[(oy + 13) * S + (ox + 8)] = "";
    grid[(oy + 13) * S + (ox + 9)] = "";
    grid[(oy + 14) * S + (ox + 7)] = "";
    grid[(oy + 14) * S + (ox + 8)] = "";

    // 鋭い刃面を走る白銀の艶
    const s = (f % 24) - 4;
    if (s >= 0 && s <= 8) {
      const bx = ox + 5 + s;
      const by = oy + 8 - s;
      px(bx, by, PAL.W);
      px(bx + 1, by, PAL.W);
      px(bx + 1, by + 1, PAL.L);
    }

    // 刃先の鋭い閃光（きらり）
    const tx = ox + 16, ty = oy;
    if (f >= 10 && f < 20) {
      const k = f - 10;
      dot(tx, ty, PAL.W);
      if (k >= 2 && k < 8) {
        dot(tx - 1, ty, PAL.C); dot(tx + 1, ty, PAL.C);
        dot(tx, ty - 1, PAL.C); dot(tx, ty + 1, PAL.C);
      }
      if (k >= 3 && k < 6) {
        dot(tx - 2, ty, PAL.W); dot(tx + 2, ty, PAL.W);
        dot(tx, ty - 2, PAL.W); dot(tx, ty + 2, PAL.W);
      }
    }
    // 柄頭の小さな反射
    if (f >= 32 && f < 38) dot(ox, oy + 15, PAL.W);

    flush();
    return canvas;
  };
})();
return equip_steel_dagger_8bit;
},
function(){
const equip_oak_staff_8bit = (() => {
  // 樫の杖　12fps・48コマ
  const S = 24, N = 48;
  const K = "#211718";
  const PAL = {
    L: "#d49a5d", W: "#9e6638", w: "#6e421e", d: "#472710",
    G: "#6bd44c", g: "#308729", l: "#b8f77e",
    S: "#b3c0d6", s: "#6e7b94",
    C: "#d6f8ff", B: "#5cd1ff", b: "#1d7ee6", D: "#114494", H: "#ffffff"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let grid = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) grid[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function art(ox, oy, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== "." && PAL[ch]) px(ox + i, oy + j, PAL[ch]);
      }
    });
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = grid.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const staffRows = [
    "...........wLww...",
    "..........wW.BBw..",
    "..........wLBBBBw.",
    "...........wBBBBw.",
    "..........wLWbDw..",
    ".........LWww..w..",
    "........LWwd......",
    ".......LWwd.......",
    "..lG..LWwd........",
    "..gGGLWwd.........",
    "...gLWwd..........",
    "....LWwd..........",
    "...LWwd...........",
    "..LWwd............",
    ".SWwd.............",
    "SSsd..............",
    "ss................"
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    grid = new Array(S * S).fill("");
    post = [];
    const ph = (f / N) * Math.PI * 2;
    const pulse = Math.sin(ph * 2);
    const bob = f >= 12 && f < 36 ? -1 : 0;
    const ox = 3, oy = 4 + bob;

    art(ox, oy, staffRows);

    // 節のある木の質感と小さな葉
    px(ox + 6, oy + 7, PAL.d);
    px(ox + 5, oy + 10, PAL.L);
    px(ox + 1, oy + 9, PAL.l);

    // 先端の青い魔石（淡く脈打つ）
    const gx = ox + 13, gy = oy + 2;
    const c1 = pulse > 0.35 ? PAL.H : pulse > -0.3 ? PAL.C : PAL.B;
    const c2 = pulse > 0.35 ? PAL.C : pulse > -0.3 ? PAL.B : PAL.b;
    const c3 = pulse > 0.35 ? PAL.B : pulse > -0.3 ? PAL.b : PAL.D;
    px(gx, gy - 1, c1); px(gx + 1, gy - 1, c2);
    px(gx - 1, gy, c1); px(gx, gy, c2); px(gx + 1, gy, c2); px(gx + 2, gy, c3);
    px(gx - 1, gy + 1, c2); px(gx, gy + 1, c2); px(gx + 1, gy + 1, c3);
    px(gx, gy + 2, c3); px(gx + 1, gy + 2, PAL.D);
    // 魔石の白いハイライト芯
    px(gx, gy, pulse > 0 ? PAL.H : PAL.C);

    // 周囲に浮かぶ小さな光粒（3粒が順に昇る）
    for (let i = 0; i < 3; i++) {
      const m = (f + i * 16) % 48;
      if (m < 24) {
        const rise = Math.floor(m / 6);
        const mx = gx + (i === 0 ? -3 : i === 1 ? 3 : 0) + (i === 2 ? Math.round(Math.sin(m * 0.5)) : 0);
        const my = gy + 2 - rise;
        dot(mx, my, m < 12 ? PAL.C : PAL.H);
      }
    }

    flush();
    return canvas;
  };
})();
return equip_oak_staff_8bit;
},
function(){
const equip_round_shield_8bit = (() => {
  // 木の丸盾　12fps・48コマ
  const S = 24, N = 48;
  const K = "#1f171a";
  const PAL = {
    W: "#f5f9ff", L: "#d6e0f0", M: "#95a5bd", m: "#5d6c85", D: "#3c475c",
    A: "#e0ab6c", B: "#c78547", b: "#9e602b", d: "#6e3d18", s: "#4d270e",
    Y: "#f5cb56", y: "#c78c20"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let grid = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) grid[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function art(ox, oy, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== "." && PAL[ch]) px(ox + i, oy + j, PAL[ch]);
      }
    });
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = grid.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const shieldRows = [
    ".....LLLLLL.....",
    "...LLMMmMMMML...",
    "..LMMAAsBBsBML..",
    ".LMBAsBBsBBsBML.",
    ".LMAsBBsBBsBBmL.",
    "LMBAsBssBBsBBsmD",
    "LMBAsBLLLLMBSbmD",
    "LMBsBLWWLLMmSbmD",
    "LMBsBLWLLMMmSbmD",
    "LMbsBMLLMMmmSbmD",
    "LMbsBsmMMmmBSbmD",
    ".MbsBBsBBsBbbmD.",
    ".MdsBBsBBsBbdmD.",
    "..MdsBBsBBsdmD..",
    "...DmmMMMMmmD...",
    ".....DDDDDD....."
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    grid = new Array(S * S).fill("");
    post = [];
    // 小さく構え動く（上にぐっと持ち上げる）
    const brace = f >= 6 && f < 18 ? -1 : f >= 30 && f < 40 ? 1 : 0;
    const dx = f >= 10 && f < 16 ? 1 : 0;
    const ox = 4 + dx, oy = 4 + brace;

    art(ox, oy, shieldRows);

    // 木の縦板の割れ目と暖色の光沢をすっきり整える
    for (let y = 2; y <= 13; y++) {
      for (const sx of [5, 8, 10]) {
        if (y < 6 || y > 9 || sx !== 8) {
          if (grid[(oy + y) * S + (ox + sx)] === PAL.s || grid[(oy + y) * S + (ox + sx)] === PAL.B) {
            px(ox + sx, oy + y, PAL.s);
          }
        }
      }
    }

    // 鉄の縁を留める4つの丸鋲
    const rivets = [
      [ox + 7, oy + 1], [ox + 8, oy + 1],
      [ox + 1, oy + 7], [ox + 14, oy + 7],
      [ox + 7, oy + 14]
    ];
    for (const [rx, ry] of rivets) px(rx, ry, PAL.Y);
    px(ox + 1, oy + 8, PAL.y);
    px(ox + 14, oy + 8, PAL.y);
    px(ox + 8, oy + 14, PAL.y);

    // 中央の丸鋲がきらりと反射
    const shine = (f % 24) - 2;
    if (shine >= 0 && shine <= 5) {
      px(ox + 6 + Math.min(3, shine), oy + 6 + Math.max(0, shine - 2), PAL.W);
    }
    if (f >= 4 && f < 10) dot(ox + 6, oy + 6, PAL.W);
    if (f >= 20 && f < 26) px(ox + 7, oy + 1, PAL.W);
    if (f >= 32 && f < 38) px(ox + 1, oy + 7, PAL.W);
    if (f >= 40 && f < 46) px(ox + 14, oy + 7, PAL.W);

    flush();
    return canvas;
  };
})();
return equip_round_shield_8bit;
},
function(){
const equip_iron_axe_8bit = (() => {
  // 鉄の手斧　12fps・48コマ
  const S = 24, N = 48;
  const K = "#1a1924";
  const PAL = {
    L: "#d69458", W: "#a86834", w: "#73421c", d: "#472710",
    G: "#5c3522", g: "#3b1f14",
    E: "#f5f9ff", C: "#c7d6eb", M: "#8c9db5", m: "#596880", D: "#384357",
    H: "#ffffff"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let grid = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) grid[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function art(ox, oy, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== "." && PAL[ch]) px(ox + i, oy + j, PAL[ch]);
      }
    });
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = grid.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const axeRows = [
    ".........MMm......",
    "........MMmMC.....",
    ".......MMmmCCE....",
    "......mMMmmmCE....",
    ".......mMMmmCCE...",
    "........LWmMMCCE..",
    ".......LWw.mMMCE..",
    "......LWw...mMCE..",
    ".....LWw.....mCE..",
    "....LWw.......CE..",
    "...LWw.........E..",
    "..gGw.............",
    ".GgG..............",
    "gGg...............",
    "Md................"
  ];

  const edgePts = [
    [13, 2], [14, 3], [15, 4], [15, 5], [15, 6], [15, 7], [15, 8], [15, 9]
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    grid = new Array(S * S).fill("");
    post = [];
    const bob = f >= 14 && f < 34 ? -1 : 0;
    const ox = 3, oy = 5 + bob;

    art(ox, oy, axeRows);

    // 刃の厚みを丸く滑らかに整える（穴を作らず塊感を出す）
    px(ox + 9, oy + 5, PAL.m); px(ox + 10, oy + 5, PAL.M);
    px(ox + 10, oy + 6, PAL.m); px(ox + 11, oy + 6, PAL.M);
    px(ox + 11, oy + 7, PAL.m); px(ox + 12, oy + 7, PAL.M);
    px(ox + 12, oy + 8, PAL.m); px(ox + 13, oy + 8, PAL.M);
    px(ox + 13, oy + 9, PAL.C);
    px(ox + 11, oy + 3, PAL.C);
    px(ox + 11, oy + 4, PAL.M);
    px(ox + 12, oy + 5, PAL.M);
    px(ox + 12, oy + 6, PAL.C);
    px(ox + 13, oy + 7, PAL.C);
    px(ox + 14, oy + 10, PAL.C);
    px(ox + 14, oy + 9, PAL.C);
    px(ox + 15, oy + 9, PAL.E);
    px(ox + 15, oy + 10, PAL.E);

    // 柄頭の金具と木目の陰
    px(ox + 1, oy + 14, PAL.D);
    px(ox + 2, oy + 13, PAL.g);
    px(ox + 7, oy + 4, PAL.L); px(ox + 8, oy + 4, PAL.W);

    // 弧を描く刃を走る金属光沢
    const idx = Math.floor((f % 24) * 0.55) - 1;
    for (let k = 0; k < 2; k++) {
      const p = edgePts[idx + k];
      if (!p) continue;
      px(ox + p[0], oy + p[1], PAL.H);
    }

    // 刃先の鋭い閃光
    if (f >= 12 && f < 20) {
      const sx = ox + 15, sy = oy + 5;
      dot(sx, sy, PAL.H);
      if (f >= 14 && f < 18) {
        dot(sx - 1, sy, PAL.C); dot(sx + 1, sy, PAL.C);
        dot(sx, sy - 1, PAL.C); dot(sx, sy + 1, PAL.C);
      }
    }

    flush();
    return canvas;
  };
})();
return equip_iron_axe_8bit;
},
function(){
const equip_hunting_bow_8bit = (() => {
  // 狩人の弓　12fps・48コマ
  const S = 24, N = 48;
  const K = "#211516";
  const PAL = {
    L: "#e0a462", W: "#bd7b3d", w: "#854b1f", d: "#542c11",
    R: "#d93b3b", r: "#8c1f24",
    T: "#6a5c66", t: "#968a91",
    A: "#e6b87d", a: "#a3703c",
    E: "#f5f9ff", C: "#adc0db", M: "#5d6d87",
    F: "#ff6e61", f: "#ffffff", H: "#ffe87a"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let grid = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) grid[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function linePost(x0, y0, x1, y1, c) {
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= steps; i++) {
      dot(x0 + (x1 - x0) * i / steps, y0 + (y1 - y0) * i / steps, c);
    }
  }
  function lineGrid(x0, y0, x1, y1, c) {
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= steps; i++) {
      px(x0 + (x1 - x0) * i / steps, y0 + (y1 - y0) * i / steps, c);
    }
  }
  function art(ox, oy, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== "." && PAL[ch]) px(ox + i, oy + j, PAL[ch]);
      }
    });
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = grid.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  // しなやかな木製の反り弓
  const bowRows = [
    ".dL...............",
    "LwWL..............",
    "..wWWL............",
    "....wWWL..........",
    "......wWWL........",
    "........wRWL......",
    ".........rRRL.....",
    "..........rwWW....",
    "...........wWWL...",
    "............wWW...",
    ".............wWL..",
    ".............wWW..",
    "..............wWL.",
    "..............wWL.",
    "...............wW.",
    "..............dLL."
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    grid = new Array(S * S).fill("");
    post = [];
    // 引き絞り（0→1→2→1→0）とわずかな上下揺れ
    let draw = 0;
    if (f >= 6 && f < 16) draw = 1;
    else if (f >= 16 && f < 30) draw = 2;
    else if (f >= 30 && f < 38) draw = 1;
    const bob = f >= 18 && f < 30 ? -1 : 0;

    const ox = 3, oy = 4 + bob;
    art(ox, oy, bowRows);

    // 明るい背景でもくっきり読める引き締まった弦
    const topX = ox + 1, topY = oy + 1;
    const botX = ox + 15, botY = oy + 15;
    const midX = 7 - draw, midY = 16 + draw + bob;
    linePost(topX, topY, midX, midY, PAL.T);
    linePost(midX, midY, botX, botY, PAL.T);

    // 矢（木軸と紅白の羽根）
    const ax0 = midX, ay0 = midY;
    const ax1 = 17 - draw, ay1 = 6 + draw + bob;
    lineGrid(ax0, ay0, ax1, ay1, PAL.A);
    px(ax0 - 1, ay0, PAL.F);
    px(ax0, ay0 + 1, PAL.F);
    px(ax0 + 1, ay0 + 1, PAL.f);
    px(ax0 - 1, ay0 - 1, PAL.f);

    // 輝く銀の矢じり
    px(ax1, ay1, PAL.C);
    px(ax1 + 1, ay1, PAL.E);
    px(ax1, ay1 - 1, PAL.E);
    px(ax1 + 1, ay1 - 1, PAL.f);
    px(ax1 + 1, ay1 + 1, PAL.M);

    // 矢じりの閃光と弦の小さな光沢
    const sheen = (f % 16);
    if (sheen < 6) {
      const sx = ax0 + 2 + sheen;
      const sy = ay0 - 2 - sheen;
      if (sx < ax1 && sy > ay1) px(sx, sy, PAL.f);
    }
    if (f >= 16 && f < 30) {
      const sx = ax1 + 1, sy = ay1 - 1;
      dot(sx, sy, PAL.f);
      if (f >= 19 && f < 27) {
        dot(sx - 1, sy, PAL.H); dot(sx + 1, sy, PAL.H);
        dot(sx, sy - 1, PAL.H); dot(sx, sy + 1, PAL.H);
      }
    }
    if (f >= 36 && f < 44) dot(ax1, ay1 - 1, PAL.H);

    flush();
    return canvas;
  };
})();
return equip_hunting_bow_8bit;
}
]);
