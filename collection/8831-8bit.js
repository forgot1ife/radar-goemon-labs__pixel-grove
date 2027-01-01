window.pixelBatch("8831-8bit",[
function(){
const ani_toy_poodle_8bit = (() => {
  // トイプードル　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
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
    for (const [x, y, c] of post) {
      if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const PAL = {
    L: "#ffe4c2", A: "#f7bc88", M: "#e09058", D: "#b05f30",
    e: "#251728", W: "#ffffff", P: "#ff8599"
  };

  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    const wag = Math.round(Math.sin(ph * 4) * 0.75);
    const tilt = f >= 14 && f <= 30 ? 1 : 0;

    // ポンポン尻尾を嬉しそうに振る
    art(4, 11 + wag, [
      ".LA.",
      "LAAM",
      ".MD."
    ], PAL);
    px(7, 13, PAL.M); px(7, 14, PAL.D);

    // もこもこの体と足元
    art(7, 12, [
      ".LLAAAM..",
      "LAAAMMMD.",
      "AAAMMMMD.",
      "AAMMMMDD.",
      ".AM..AM..",
      ".LA..LA..",
      "LAAM.LAAM",
      "AMMD.AMMD",
      ".DD...DD."
    ], PAL);

    // もこもこ丸い頭と垂れ耳（目と鼻を離して愛嬌たっぷりに）
    art(6 + tilt, 3, [
      "...LLALL...",
      "..LAAAAAM..",
      ".LAALAAAMD.",
      "LAALAAAAMMD",
      "AAMAAAAAMMD",
      "AAMAAALAAMD",
      "AMDAALALAMD",
      "MDD.AAMM.DD",
      ".D...MM..D."
    ], PAL);

    // 離れたつぶらな瞳と中央の黒い鼻・舌
    const blink = f >= 34 && f <= 36;
    if (blink) {
      px(10 + tilt, 7, PAL.e); px(14 + tilt, 7, PAL.e);
    } else {
      px(10 + tilt, 7, PAL.e);
      px(14 + tilt, 7, PAL.e);
      px(10 + tilt, 6, PAL.W);
      px(14 + tilt, 6, PAL.W);
    }
    px(12 + tilt, 8, PAL.e);
    px(12 + tilt, 9, PAL.P);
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
return ani_toy_poodle_8bit;
},
function(){
const ani_golden_retriever_8bit = (() => {
  // ゴールデンレトリバー　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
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
    for (const [x, y, c] of post) {
      if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const PAL = {
    L: "#fff0a8", G: "#ffd35e", M: "#e0a534", D: "#ad721a",
    e: "#251728", W: "#ffffff", P: "#ff8da3", p: "#eb5e7a"
  };

  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    const wag = Math.sin(ph * 2);
    const ear = Math.sin(ph * 2) > 0.5 ? 1 : 0;

    // 大きなふさふさ尻尾をゆったり左右に振る
    const tail = [
      ".L",
      "LG",
      "GM",
      "GM",
      "MD",
      ".MD",
      "..D"
    ];
    tail.forEach((row, j) => {
      const k = Math.max(0, 1 - j / 5.5);
      const dx = Math.round(wag * 1.4 * k);
      for (let i = 0; i < row.length; i++) px(4 + dx + i, 10 + j, PAL[row[i]]);
    });
    px(6, 16, PAL.M); px(7, 17, PAL.M); px(8, 17, PAL.D);

    // 黄金色の座り体とふさふさの胸毛
    art(8, 11, [
      ".LLLLGGGM.",
      "LLLLGGGMD.",
      "LLLLGGGMD.",
      "LLGGGGMMD.",
      "LGGMGGMMD.",
      "GGM.GM.MD.",
      "LGG.GG.MD.",
      "LGM.GM.DD.",
      "MDD.MD..D.",
      ".DD..DD..."
    ], PAL);

    // 優しい垂れ耳と正面笑顔の丸頭
    art(7, 3, [
      "...LLGGGM...",
      "..LLGGGGG...",
      ".MLLGGGGGGM.",
      "MMLGGeGGeGMM",
      "MDLGGLLGGMDM",
      "MD.GLGGeGLD.",
      "D..LLGGpP...",
      "....MMpP...."
    ], PAL);

    // 左垂れ耳の動き
    if (ear) {
      px(7, 8, PAL.M); px(7, 9, PAL.D);
    }

    // 優しい瞳の光とピンクの舌
    const blink = f >= 22 && f <= 24;
    if (blink) {
      px(12, 6, PAL.e); px(15, 6, PAL.e);
    } else {
      px(12, 6, PAL.e); px(15, 6, PAL.e);
      px(12, 5, PAL.W); px(15, 5, PAL.W);
    }
    px(14, 8, PAL.e);
    const tong = Math.sin(ph * 4) > 0 ? 1 : 0;
    px(14, 9, PAL.p); px(15, 9, PAL.P);
    if (tong) px(14, 10, PAL.P);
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
return ani_golden_retriever_8bit;
},
function(){
const ani_chihuahua_dog_8bit = (() => {
  // チワワ　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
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
    for (const [x, y, c] of post) {
      if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const PAL = {
    W: "#fff8ed", C: "#f0d9be", M: "#d9b796", D: "#b89373",
    P: "#f5a3ad", p: "#e87d8b",
    e: "#251728", b: "#59352f", h: "#ffffff"
  };

  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    const wag = Math.round(Math.sin(ph * 6) * 0.9);
    const earL = (f >= 6 && f <= 10) || (f >= 28 && f <= 31) ? 1 : 0;
    const earR = (f >= 18 && f <= 21) || (f >= 38 && f <= 41) ? 1 : 0;

    // くるんとした尻尾を小刻みに振る
    art(4, 11 + wag, [
      "WC",
      "CM",
      ".MD"
    ], PAL);
    px(6, 14, PAL.M); px(7, 15, PAL.M); px(8, 16, PAL.D);

    // 華奢で小さな座り体
    art(9, 12, [
      ".WWWC...",
      "WWWWCM..",
      "WWWCCM..",
      "WWWCCMM.",
      "WWCCCCM.",
      "WWC.C.CM",
      "WWC.C.CD",
      "WCC.C.DD",
      ".DD...D."
    ], PAL);

    // くりくりした大きな瞳の丸頭
    art(8, 6, [
      ".WWWWWWWC..",
      "WWWWWCCCCM.",
      "WWehCWWehCM",
      "WWbeCWWbeCM",
      "WPWWWeWWWPM",
      ".WWCCCCCMD.",
      "..CCMMMDD.."
    ], PAL);

    // 大きな立ち耳（交互にぴくぴく動く）
    art(6, 3 + earL, [
      "W...",
      "WPW.",
      "WPPC",
      ".WPC"
    ], PAL);
    art(15, 3 + earR, [
      "...C",
      ".CWC",
      "CPPC",
      "CPW."
    ], PAL);

    // くりくり瞳の瞬き
    const blink = f >= 24 && f <= 26;
    if (blink) {
      px(10, 8, PAL.e); px(11, 8, PAL.e);
      px(15, 8, PAL.e); px(16, 8, PAL.e);
      px(10, 9, PAL.C); px(11, 9, PAL.C);
      px(15, 9, PAL.C); px(16, 9, PAL.C);
    }
    px(13, 10, PAL.e);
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
return ani_chihuahua_dog_8bit;
},
function(){
const ani_dachshund_dog_8bit = (() => {
  // ダックスフンド　12fps・48コマ
  const S = 24, N = 48;
  const K = "#140e1a";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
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
    for (const [x, y, c] of post) {
      if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const PAL = {
    B: "#312d45", b: "#4d4769", h: "#736c94",
    T: "#e88d36", t: "#ffba66", d: "#ad5a1c",
    e: "#140e1a", W: "#ffffff"
  };

  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    const step = Math.floor(f / 6) % 2;
    const wag = Math.round(Math.sin(ph * 6) * 0.8);
    const bob = step ? -1 : 0;

    // 元気に振る細いしっぽ（体にしっかり接続）
    px(3, 9 + wag + bob, PAL.h);
    px(4, 10 + Math.round(wag * 0.5) + bob, PAL.b);
    px(4, 11 + bob, PAL.b);
    px(5, 11 + bob, PAL.B);

    // 艶やかな黒と茶（ブラック＆タン）の長い胴体
    art(5, 11 + bob, [
      "hhhbbbbbbbbbbb",
      "bbBBBBBBBBBBBb",
      "BBBBBBBBBBBBTT",
      "dTTBBBBBBBTTTd",
      ".ddTTTTTTTddd."
    ], PAL);

    // 短い脚でトコトコ足踏み
    const l1 = step ? 0 : -1;
    const l2 = step ? -1 : 0;
    px(6, 16 + l1, PAL.T); px(6, 17 + l1, PAL.d);
    px(8, 16 + l2, PAL.t); px(8, 17 + l2, PAL.T);
    px(13, 16 + l2, PAL.T); px(13, 17 + l2, PAL.d);
    px(15, 16 + l1, PAL.t); px(15, 17 + l1, PAL.T);

    // 丸い垂れ耳と長いマズルの頭
    art(14, 6 + bob, [
      ".hbb...",
      "hbbbTT.",
      "hbBbTTT",
      "hbBTTTe",
      "hbBttt.",
      "bBBd..."
    ], PAL);
    // 瞳の光と鼻先
    px(17, 7 + bob, PAL.W);
    px(17, 8 + bob, PAL.e);
    px(20, 9 + bob, PAL.e);
    // 垂れ耳の先
    px(14, 11 + bob, PAL.B);
    px(15, 11 + bob, PAL.b);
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
return ani_dachshund_dog_8bit;
},
function(){
const ani_husky_dog_8bit = (() => {
  // シベリアンハスキー　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function art(x, y, rows, pal) {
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
    for (const [x, y, c] of post) {
      if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const PAL = {
    D: "#525e7a", G: "#7c8aa6", L: "#a8b5cc",
    W: "#ffffff", c: "#edf3fc", s: "#c4d1e6",
    B: "#1e78e6", b: "#78c8ff", e: "#251728", I: "#99d6ff"
  };

  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    const sway = Math.round(Math.sin(ph) * 0.75);
    const earTwitch = f >= 12 && f <= 16 ? 1 : 0;

    // ふさふさの巻き尾
    art(4 + sway, 10, [
      ".LW",
      "GGW",
      "DGG",
      "DGc",
      ".DD"
    ], PAL);
    px(6, 15, PAL.D); px(7, 16, PAL.G); px(8, 17, PAL.D);

    // 灰白のシャープな座り体
    art(7, 11, [
      ".GLWWWWG.",
      "GGWWWWWWc",
      "DGWWWWWcc",
      "DGWWcWWcs",
      "DDWWcWWcs",
      "DDW.W.Wcs",
      "DDc.c.css",
      ".ss.s..s."
    ], PAL);

    // シャープな額のマスク模様と立ち耳の頭
    art(7, 3, [
      ".G.....G.",
      "GWL...LWG",
      "GGGLGLGGG",
      "GWWGGGWWG",
      "GWWWWWWWG",
      "GWWcWcWWc",
      ".WWcWcWs.",
      "..ccWss.."
    ], PAL);
    if (earTwitch) {
      px(8, 3, ""); px(9, 3, PAL.G);
    }

    // 離れた凛々しい青い瞳と黒い鼻
    const blink = f >= 34 && f <= 36;
    if (blink) {
      px(9, 7, PAL.e); px(13, 7, PAL.e);
    } else {
      px(9, 7, PAL.B); px(10, 7, PAL.e);
      px(13, 7, PAL.b); px(14, 7, PAL.e);
      px(9, 6, PAL.W); px(13, 6, PAL.W);
    }
    px(12, 8, PAL.e);

    // 口元からふわりと浮かぶ白い息（薄い水色でくっきり視認）
    const br = (f % 24) / 24;
    if (br < 0.78) {
      const bx = 17 + Math.round(br * 3);
      const by = 9 - Math.round(br * 2);
      dot(bx, by, br < 0.45 ? PAL.I : PAL.s);
      dot(bx + 1, by, PAL.W);
      if (br > 0.16 && br < 0.62) {
        dot(bx, by - 1, PAL.W);
        dot(bx + 1, by - 1, PAL.I);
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
return ani_husky_dog_8bit;
},
function(){
const ani_cockatiel_bird_8bit = (() => {
  // オカメインコ　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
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
    for (const [x, y, c] of post) {
      if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const PAL = {
    Y: "#ffe866", y: "#f7c934",
    C: "#fff8db", c: "#e6dbb8",
    O: "#ff7828", o: "#f25a18",
    G: "#9e9ca8", g: "#6e6c78", L: "#c9c6cf",
    B: "#a68e84", e: "#251728", W: "#ffffff",
    T: "#9c623a", t: "#6b3f24"
  };

  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    const bob = Math.sin(ph * 4) > 0.35 ? 1 : 0;
    const crestTilt = Math.sin(ph * 2) > 0.3 ? 1 : 0;

    // 止まり木（固定）
    art(6, 16, [
      "TTTTTTTTTT",
      "tttttttttt"
    ], PAL);

    // 長い灰色の尾羽（頭と反対にわずかに揺れる）
    art(5 - (bob ? 0 : 0), 17, [
      "..Gg",
      ".Gg.",
      "Gg..",
      "g..."
    ], PAL);

    // クリーム色の体と灰色の翼
    art(8, 10 + (bob ? 1 : 0), [
      "..CCCc..",
      ".LGGCCc.",
      ".LGGGCc.",
      "LGGGgCc.",
      "LGGggcc.",
      ".gGg...."
    ], PAL);
    // 止まり木を掴む小さな脚
    px(10, 15, PAL.B); px(11, 15, PAL.B);
    px(13, 15, PAL.B); px(14, 15, PAL.B);

    // 黄色い冠羽（ぴょこんと上下）
    art(10 + crestTilt, 3 + bob, [
      "Y..",
      "Yy.",
      ".Yy"
    ], PAL);

    // 頭と丸いオレンジチーク・くちばし
    art(10, 6 + bob, [
      ".YYYy.",
      "YYeYYB",
      "YYoCYb",
      ".OCCc."
    ], { ...PAL, b: "#7a665e" });
    // 瞳の光とオレンジの丸チーク強調
    const blink = f >= 30 && f <= 32;
    if (blink) {
      px(12, 7 + bob, PAL.Y);
      px(12, 8 + bob, PAL.e);
    } else {
      px(12, 7 + bob, PAL.e);
      px(13, 7 + bob, PAL.W);
    }
    px(11, 8 + bob, PAL.o); px(12, 8 + bob, PAL.O);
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
return ani_cockatiel_bird_8bit;
},
function(){
const ani_chipmunk_cute_8bit = (() => {
  // シマリス　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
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
    for (const [x, y, c] of post) {
      if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const PAL = {
    L: "#f0a85e", M: "#cc7635", D: "#91471d",
    S: "#3b1f14", W: "#fff4de", C: "#f7d8b5",
    A: "#b56e2d", a: "#784118", c: "#542c11",
    e: "#251728", h: "#ffffff"
  };

  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    const sway = Math.sin(ph * 2);
    const chew = Math.floor(f / 4) % 2;

    // 大きなふさふさ茶色の尻尾
    const tail = [
      ".LM.",
      "LMSM",
      "LWSM",
      "LWSd",
      "MSMd",
      "MSMd",
      ".MDd",
      "..Dd"
    ];
    tail.forEach((row, j) => {
      const k = Math.max(0, 1 - j / 6.5);
      const dx = Math.round(sway * 1.15 * k);
      for (let i = 0; i < row.length; i++) px(4 + dx + i, 7 + j, PAL[row[i]]);
    });
    px(6, 15, PAL.D); px(7, 16, PAL.M); px(8, 17, PAL.D);

    // 丸い背中のカーブ縞模様とクリームお腹
    art(8, 10, [
      "SMWSMCC",
      "SMWSCCC",
      "DMWSCCC",
      "DMWSCCC",
      "DMWSCCC",
      "DMMCCCC",
      ".DM.CC.",
      "..D.DD."
    ], PAL);

    // ぷっくり頬袋の頭と小さな丸耳
    art(9, 4, [
      "LM...ML",
      "LLM.MLL",
      ".LMMMML",
      "LMMMWML",
      "CCWWCCC",
      ".CCCCM."
    ], PAL);
    // もぐもぐ頬袋
    if (chew) {
      px(10, 8, PAL.W); px(16, 8, PAL.W);
      px(10, 9, PAL.C);
    }
    // くりくり瞳と鼻先
    px(13, 6, PAL.h);
    px(13, 7, PAL.e);
    px(16, 7, PAL.e);

    // 両手で抱えたどんぐり（もぐもぐ上下）
    const ay = 10 + chew;
    art(15, ay, [
      ".cc.",
      "caac",
      "AAAa",
      ".Aa."
    ], PAL);
    px(14, ay + 1, PAL.W); px(14, ay + 2, PAL.C);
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
return ani_chipmunk_cute_8bit;
},
function(){
const ani_arctic_fox_8bit = (() => {
  // ホッキョクギツネ　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function art(x, y, rows, pal) {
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
    for (const [x, y, c] of post) {
      if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const PAL = {
    W: "#ffffff", c: "#edf4fd", s: "#c4d6ed", d: "#93abc9",
    p: "#d4bfd9", B: "#2f78cf", b: "#78c2ff", e: "#251728", I: "#a8e0ff"
  };

  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    const tip = Math.round(Math.sin(ph) * 0.85);
    const ear = f >= 18 && f <= 21 ? 1 : 0;

    // 体に大きく巻きつく真っ白なふわふわ尻尾
    art(3, 9 + tip, [
      ".Wc.",
      "WWcs",
      "WWcs",
      "WWcs"
    ], PAL);
    art(4, 13, [
      "WWccsss........",
      "WWWWWWccsscccc.",
      "cWWWWWWWWWWWccs",
      ".ccWWWWWccccssd",
      "..sscccccsssdd.",
      "...ddsssssddd.."
    ], PAL);

    // 真っ白な冬毛の丸い頭と小さな丸耳
    art(6, 4, [
      ".W...W.",
      "WpW.WpW",
      "WWWWWWc",
      "WWWWWWcs",
      "WWWWWWWs",
      "WWWWWccs",
      ".Wcccs."
    ], PAL);
    if (ear) {
      px(7, 4, ""); px(8, 4, PAL.W);
    }

    // はっきりした青い丸目と黒い鼻
    const blink = f >= 34 && f <= 36;
    if (blink) {
      px(8, 8, PAL.e); px(11, 8, PAL.e);
    } else {
      px(8, 8, PAL.B); px(9, 8, PAL.e);
      px(11, 8, PAL.B); px(12, 8, PAL.e);
      px(8, 7, PAL.b); px(11, 7, PAL.b);
    }
    px(10, 9, PAL.e);

    art(8, 11, [
      "WWWWWc",
      "WWWWcs"
    ], PAL);

    // 雪のきらめき
    const t1 = (f + 4) % 48;
    const t2 = (f + 28) % 48;
    if (t1 < 10) {
      dot(18, 6, PAL.I);
      if (t1 >= 3 && t1 <= 6) {
        dot(17, 6, PAL.W); dot(19, 6, PAL.W);
        dot(18, 5, PAL.W); dot(18, 7, PAL.W);
      }
    }
    if (t2 < 10) {
      dot(3, 5, PAL.I);
      if (t2 >= 3 && t2 <= 6) dot(3, 4, PAL.W);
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
return ani_arctic_fox_8bit;
},
function(){
const ani_snow_crab_8bit = (() => {
  // ズワイガニ　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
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
    for (const [x, y, c] of post) {
      if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const PAL = {
    H: "#ffab70", L: "#ff6e3d", R: "#de4023", D: "#a32214",
    C: "#ffd9a8", e: "#251728", W: "#ffffff"
  };

  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    const bodyBob = Math.round(Math.sin(ph * 2) * 0.6);
    const snip = Math.floor(f / 6) % 2;
    const legA = Math.round(Math.sin(ph * 4) * 0.85);
    const legB = -legA;
    const legC = Math.round(Math.cos(ph * 4) * 0.75);

    // 細長い8本の関節脚（位相差でリズミカルに揺れる）
    art(3, 12 + legA, [
      "LLRR",
      "R..."
    ], PAL);
    art(3, 15 + legB, [
      ".LRR",
      "RR..",
      "D..."
    ], PAL);
    art(5, 17 + legC, [
      ".RR",
      "D.."
    ], PAL);
    art(17, 12 + legB, [
      "RRLL",
      "...R"
    ], PAL);
    art(17, 15 + legA, [
      "RRL.",
      "..RR",
      "...D"
    ], PAL);
    art(16, 17 - legC, [
      "RR.",
      "..D"
    ], PAL);

    // 鮮やかな朱色の丸い甲羅とクリーム腹
    art(7, 9 + bodyBob, [
      "..HHHLLL..",
      ".HLLLLLLR.",
      "HLLRLRLLRR",
      "LLLLRRRRDD",
      ".LRRCCRRD.",
      "..DDDDDD.."
    ], PAL);

    // ぴょこっと出た目
    px(10, 8 + bodyBob, PAL.R); px(10, 7 + bodyBob, PAL.e); px(10, 6 + bodyBob, PAL.W);
    px(13, 8 + bodyBob, PAL.R); px(13, 7 + bodyBob, PAL.e); px(13, 6 + bodyBob, PAL.W);

    // 腕とハサミ（ちょきちょき開閉＆軽く上下）
    const clawY = 4 + (snip ? 0 : 1);
    px(6, 9 + bodyBob, PAL.R); px(5, 8 + bodyBob, PAL.L);
    px(17, 9 + bodyBob, PAL.R); px(18, 8 + bodyBob, PAL.L);
    if (snip) {
      art(4, clawY, [
        "H.H",
        "LRL",
        ".R."
      ], PAL);
      art(17, clawY, [
        "H.H",
        "LRL",
        ".R."
      ], PAL);
    } else {
      art(4, clawY, [
        ".H.",
        "HLL",
        ".R."
      ], PAL);
      art(17, clawY, [
        ".H.",
        "LLH",
        ".R."
      ], PAL);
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
return ani_snow_crab_8bit;
},
function(){
const ani_swallowtail_butterfly_8bit = (() => {
  // アゲハチョウ　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function art(x, y, rows, pal) {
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
    for (const [x, y, c] of post) {
      if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const PAL = {
    L: "#fffcd6", Y: "#f7ed9c", D: "#d9c868",
    B: "#3a304d", b: "#1d1526",
    U: "#3b8ef0", u: "#85cbff",
    R: "#e83f4f", r: "#ff8c96",
    S: "#fff4a8"
  };

  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    const flap = Math.cos(ph * 2);
    const scaleX = 0.66 + 0.34 * Math.abs(flap);
    const dy = Math.round(Math.sin(ph * 2) * 0.85);

    // クリーム色が映える左右の大きな翅（青・赤の目玉紋＋尾状突起）
    const leftWing = [
      "bBBbB...",
      "BLLLLB..",
      "BLbLLLB.",
      "BLbYYYLB",
      ".bBYYbYB",
      "..bYYLB.",
      "..BLYB..",
      "..BuUB..",
      "..BDRB..",
      "...BBb..",
      "..b....."
    ];
    leftWing.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === ".") continue;
        const dist = row.length - i;
        const lx = Math.round(11 - dist * scaleX);
        const rx = Math.round(12 + dist * scaleX);
        const yy = 6 + j + dy;
        px(lx, yy, PAL[ch]);
        px(rx, yy, PAL[ch]);
      }
    });

    // 黒い胴体と触角
    art(11, 6 + dy, [
      "BB",
      "bB",
      "bB",
      "bB",
      "bB",
      "bB",
      "BB",
      "bb"
    ], PAL);
    dot(10, 4 + dy, PAL.b); dot(10, 5 + dy, PAL.B);
    dot(13, 4 + dy, PAL.b); dot(13, 5 + dy, PAL.B);

    // ふわりと舞う光の粒
    const t1 = (f + 4) % 48;
    const t2 = (f + 26) % 48;
    if (t1 < 12) dot(4, 15 - Math.floor(t1 / 4), PAL.S);
    if (t2 < 12) dot(19, 8 - Math.floor(t2 / 4), PAL.u);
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
return ani_swallowtail_butterfly_8bit;
}
]);
