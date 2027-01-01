window.pixelBatch("9161-8bit",[
function(){
const mon_dark_knight_mini_8bit = (() => {
  // 黒鎧の騎士 12fps・48コマ
  const S = 24, N = 48;
  const K = "#14101c";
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
    R: "#e22b40", r: "#a61c32", p: "#ff6675",
    L: "#9aa2c4", M: "#626a88", D: "#383b52", V: "#1a1422",
    E: "#ff2a3c",
    C: "#2a243a", c: "#483e64",
    W: "#ffffff", S: "#c4d8f4", s: "#748ab5",
    G: "#f4c232", g: "#b87c1c"
  };

  const capeA = [
    ".cC.",
    "cCC.",
    "cCC.",
    "cCD.",
    "CCC.",
    ".cC."
  ];
  const capeB = [
    ".cC.",
    ".cC.",
    "cCC.",
    "cCD.",
    "CC..",
    "cC.."
  ];
  const body = [
    "..pRR..L......",
    "..rrL.MM..L...",
    "...LMLMMLLMM..",
    "...MMLLMMMDD..",
    "...MVVVVVVVD..",
    "...MVEVVVEVD..",
    "...DMVVVVVMD..",
    ".LMDMDDDDMDML.",
    "LMMDMLLMMDDMM.",
    "MMMDMDDDDMDMM.",
    ".DDDMGggDMDD..",
    "...DMDDDDMD...",
    "...DMD..DMD...",
    "...MMD..MMD...",
    "...DDD..DDD..."
  ];
  const sword = [
    "...W",
    "..SW",
    ".SSW",
    ".sSW",
    "sSSW",
    "sSW.",
    "sSW.",
    "sS..",
    "GG..",
    "Mg..",
    ".G.."
  ];

  function scene(f) {
    const bob = (f >= 12 && f < 36) ? 1 : 0;
    const capeStep = Math.floor(f / 6) % 2;
    const swShift = (f >= 16 && f < 28) ? 1 : 0;

    art(2, 11 + (capeStep ? 0 : 1), capeStep ? capeA : capeB, pal);
    if (f % 12 < 4) px(2, 16, pal.c);
    art(3, 4 + bob, body, pal);
    // 右手のガントレットを大剣の柄にしっかり接続
    px(15, 13 + bob, pal.L);
    px(16, 13 + bob, pal.M);
    px(16, 14 + bob, pal.D);
    art(16, 4 + bob - swShift, sword, pal);
    // 柄と手の接合
    px(16, 13 + bob - swShift, pal.G);

    // 兜の赤い瞳の鋭い輝き
    const eyePhase = f % 24;
    if (eyePhase >= 10 && eyePhase <= 18) {
      const bright = (eyePhase >= 12 && eyePhase <= 16);
      dot(8, 9 + bob, bright ? "#ffbcc2" : "#ff6878");
      dot(12, 9 + bob, bright ? "#ffbcc2" : "#ff6878");
      if (bright) {
        dot(7, 9 + bob, "#ff4054");
        dot(13, 9 + bob, "#ff4054");
      }
    }

    // 刀身を走る白い閃光
    const sp = f % 24;
    if (sp < 10) {
      const sy = 5 + bob - swShift + sp;
      const sx = 19 - Math.floor(sp / 3);
      if (sy <= 11 + bob - swShift && sx >= 16) {
        dot(sx, sy, "#ffffff");
        if (sy > 5 + bob - swShift) dot(sx, sy - 1, "#dceeff");
      }
    }
    if (f >= 6 && f <= 9) dot(19, 3 + bob - swShift, "#fff4b8");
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
return mon_dark_knight_mini_8bit;
},
function(){
const mon_cactus_monster_8bit = (() => {
  // 歩くサボテン 12fps・36コマ
  const S = 24, N = 36;
  const K = "#162618";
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
    L: "#84ee72", G: "#44be50", D: "#24803c", S: "#18592b",
    F: "#f03658", f: "#ff7e96", Y: "#ffe250",
    E: "#171422", W: "#ffffff", P: "#ff88a8"
  };

  const flower = [
    "..FfF..",
    ".FfYfF.",
    "..FfF.."
  ];
  const body = [
    "..LGGDG..",
    ".LLGGDGG.",
    "LLGGGGDGG",
    "LGGGGGGDG",
    "LGGDGGDGG",
    "LGGDGGDGG",
    "LGGGGGDDG",
    "DGGGGGDDG",
    "DDGGGGDDS",
    ".DDGGDDS.",
    "..DD.DD.."
  ];
  const armL = [
    "LG.",
    "LGD",
    "LGD",
    ".DD"
  ];
  const armR = [
    ".GL",
    "DGL",
    "DGL",
    "DD."
  ];

  function scene(f) {
    const hopCycle = f % 18;
    const hop = (hopCycle >= 3 && hopCycle <= 9) ? (hopCycle >= 5 && hopCycle <= 7 ? 2 : 1) : 0;
    const armLWave = Math.round(Math.sin(f * Math.PI / 9));
    const armRWave = Math.round(Math.sin(f * Math.PI / 9 + Math.PI * 0.65));
    const y0 = 6 - hop;
    const footStep = Math.floor(f / 4) % 2;

    art(8, y0 - 3, flower, pal);
    art(7, y0, body, pal);
    if (hop > 0) {
      px(9, y0 + 11, pal.D);
      px(10, y0 + 11, pal.S);
      px(13, y0 + 11, pal.D);
      px(14, y0 + 11, pal.S);
    } else {
      px(8 + footStep, y0 + 11, pal.D);
      px(9 + footStep, y0 + 11, pal.S);
      px(14 - footStep, y0 + 11, pal.D);
      px(15 - footStep, y0 + 11, pal.S);
    }

    art(4, y0 + 3 - armLWave, armL, pal);
    art(16, y0 + 3 + armRWave, armR, pal);
    px(6, y0 + 6 - (armLWave > 0 ? 1 : 0), pal.G);
    px(16, y0 + 6 + (armRWave > 0 ? 1 : 0), pal.G);

    const blink = (f >= 28 && f <= 30);
    if (blink) {
      dot(9, y0 + 4, pal.E);
      dot(10, y0 + 4, pal.E);
      dot(13, y0 + 4, pal.E);
      dot(14, y0 + 4, pal.E);
    } else {
      dot(9, y0 + 4, pal.W);
      dot(9, y0 + 5, pal.E);
      dot(10, y0 + 4, pal.E);
      dot(10, y0 + 5, pal.E);
      dot(13, y0 + 4, pal.W);
      dot(13, y0 + 5, pal.E);
      dot(14, y0 + 4, pal.E);
      dot(14, y0 + 5, pal.E);
    }
    dot(8, y0 + 6, pal.P);
    dot(15, y0 + 6, pal.P);
    dot(11, y0 + 6, pal.E);
    dot(12, y0 + 6, pal.E);

    // 花の小さな輝きが巡る
    const sp = f % 18;
    if (sp >= 5 && sp <= 10) {
      dot(11 + (sp % 2), y0 - 4, "#fff8b0");
    }
    if (hop === 0 && (f % 18 >= 12 && f % 18 <= 15)) {
      dot(7, 19, "#f2dca4");
      dot(16, 19, "#f2dca4");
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
return mon_cactus_monster_8bit;
},
function(){
const mon_lightning_wisp_8bit = (() => {
  // 雷のウィスプ 12fps・48コマ
  const S = 24, N = 48;
  const K = "#162448";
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
    W: "#fffde8", L: "#ffea58", Y: "#ffbe1c", O: "#e88412",
    B: "#1e7eff", C: "#64e4ff", w: "#f0fcff", E: "#1f5cd8"
  };

  const body = [
    ".....L.....",
    "....LLL....",
    "..LLWLLLY..",
    ".LLWWLLYY..",
    "LWWLLLYYYYO",
    "LLWLLLYYYYO",
    ".LYYYYYYYO.",
    "..LYYOOYO..",
    "...LOOYO...",
    "....OYO...."
  ];

  const bolts = [
    // 左上→左下
    [[5,6,"C"],[4,7,"w"],[5,8,"B"],[4,9,"C"],[3,10,"B"]],
    // 右上→右下
    [[17,6,"B"],[18,7,"C"],[17,8,"w"],[18,9,"C"],[19,10,"B"]],
    // 下
    [[9,18,"C"],[10,19,"w"],[11,18,"B"],[12,19,"C"],[13,18,"B"]],
    // 右下→上
    [[18,13,"B"],[19,14,"w"],[18,15,"C"],[17,16,"B"]],
    // 左下
    [[4,13,"C"],[5,14,"w"],[6,15,"B"],[5,16,"C"]],
    // 上
    [[13,3,"C"],[14,4,"w"],[15,4,"B"],[16,5,"C"]]
  ];

  function scene(f) {
    const bob = Math.round(Math.sin(f * Math.PI / 12));
    const y0 = 7 + bob;

    // 周囲を巡るくっきり青い稲妻アーク
    const bA = Math.floor(f / 4) % bolts.length;
    const bB = (bA + 2) % bolts.length;
    const bC = (bA + 4) % bolts.length;
    for (const bi of [bA, bB, bC]) {
      for (const [ax, ay, ck] of bolts[bi]) {
        px(ax, ay + Math.round(bob * 0.5), pal[ck]);
      }
    }

    // 太陽のように明るい精霊本体
    art(6, y0, body, pal);

    // 可愛い青い瞳
    dot(10, y0 + 4, pal.E);
    dot(13, y0 + 4, pal.E);
    if (f % 12 >= 4 && f % 12 <= 8) {
      dot(10, y0 + 4, "#4cb8ff");
      dot(13, y0 + 4, "#4cb8ff");
    } else {
      dot(10, y0 + 4, "#88f0ff");
      dot(13, y0 + 4, "#88f0ff");
    }
    dot(11, y0 + 5, "#9c4808");
    dot(12, y0 + 5, "#9c4808");

    // 弾ける小さな火花
    const sp = f % 12;
    const sx = [19, 3, 16, 7][Math.floor(f / 12) % 4];
    const sy = [4, 15, 19, 3][Math.floor(f / 12) % 4];
    if (sp < 6) {
      dot(sx, sy, "#ffffff");
      dot(sx + (sp % 2), sy + 1, "#7ae8ff");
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
return mon_lightning_wisp_8bit;
},
function(){
const mon_pumpkin_knight_8bit = (() => {
  // かぼちゃ騎士 12fps・36コマ
  const S = 24, N = 36;
  const K = "#21141a";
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
    G: "#388c38", g: "#1f5a28",
    O: "#f4781c", L: "#ffa838", D: "#be4612",
    Y: "#ffe858", W: "#fffce0",
    I: "#9aa2b8", i: "#5c647a", R: "#bc6238",
    C: "#d62d36", c: "#8f1924",
    H: "#b47840", h: "#6c4220", S: "#e6f0ff", s: "#9ab0d0"
  };

  const pumpkinBody = [
    "....gG...",
    "...gG....",
    "..OOLLOO.",
    ".ODLOOLDO",
    ".ODLOOLDO",
    ".ODLOOLDO",
    "..ODDDDO.",
    ".IIIRRRII",
    "CIRIIIIII",
    "CIIIRRRII",
    ".c.IRIRI.",
    "...II.II.",
    "...ii.ii."
  ];

  const spear = [
    ".W..",
    "WS..",
    "sS..",
    ".HCC",
    ".HcC",
    ".H..",
    ".H..",
    ".H..",
    ".H..",
    ".h..",
    ".h..",
    ".h..",
    ".h.."
  ];

  function scene(f) {
    const bob = (f >= 18) ? 1 : 0;
    const spLift = Math.round(Math.sin(f * Math.PI / 9));
    const sy = 5 + (spLift > 0 ? -1 : (spLift < 0 ? 1 : 0));

    art(5, 4 + bob, pumpkinBody, pal);
    // 右手を槍の柄にしっかり接続
    px(14, 12 + bob, pal.I);
    px(15, 12 + bob, pal.R);
    art(14, sy, spear, pal);
    // 小さな赤い旗のなびき
    const fl = Math.floor(f / 3) % 3;
    px(18, sy + 3 + (fl === 2 ? 1 : 0), pal.C);
    px(18, sy + 4, fl === 0 ? pal.c : pal.C);
    if (fl === 1) px(19, sy + 3, pal.C);

    // マントの赤い端
    px(5, 14 + bob, pal.C);
    px(4, 15 + bob, pal.c);
    px(5, 15 + bob, pal.c);

    // かぼちゃの中の揺れる炎
    const glow = Math.floor(f / 4) % 3;
    const ey = glow === 0 ? pal.W : (glow === 1 ? pal.Y : "#ffba38");
    const mo = glow === 2 ? "#ff9218" : pal.Y;
    dot(8, 8 + bob, ey);
    dot(11, 8 + bob, ey);
    dot(8, 9 + bob, "#ff9e20");
    dot(11, 9 + bob, "#ff9e20");
    dot(8, 10 + bob, mo);
    dot(9, 10 + bob, K);
    dot(10, 10 + bob, mo);
    dot(11, 10 + bob, K);
    dot(12, 10 + bob, mo);

    // 穂先のきらめき
    if (f % 18 < 6) {
      dot(15, sy, "#ffffff");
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
return mon_pumpkin_knight_8bit;
},
function(){
const equip_silver_sword_8bit = (() => {
  // 白銀の剣 12fps・36コマ
  const S = 24, N = 36;
  const K = "#162038";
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
    W: "#ffffff", L: "#dcebff", M: "#9bb5db", D: "#5a7096",
    G: "#50648a", g: "#8ca4cc",
    B: "#2092ff", b: "#8ae8ff",
    H: "#3d4e70", h: "#6a7fa8"
  };

  const sword = [
    "..............WWW",
    ".............WLWW",
    "............WLWM.",
    "...........WLWM..",
    "..........WLWM...",
    ".........WLWM....",
    "........WLWM.....",
    ".......WLWM......",
    "...g..WLWM.......",
    "..gGgWLWM........",
    "...gGbBM.........",
    "....hBGM.........",
    "...hHGgGg........",
    "..hH..gGg........",
    ".hH....g.........",
    "LL...............",
    "MM..............."
  ];

  function scene(f) {
    art(3, 3, sword, pal);

    // 刀身を斜めに走る白い閃光
    const t = f % 24;
    if (t < 14) {
      const k = t;
      const sx = 8 + k;
      const sy = 15 - k;
      if (sx <= 19 && sy >= 3) {
        dot(sx, sy, "#ffffff");
        if (sx + 1 <= 19) dot(sx + 1, sy, "#eef7ff");
        if (sy + 1 <= 15) dot(sx, sy + 1, "#d8ecff");
      }
    }

    // 鍔の青い宝石の瞬き
    const gemPhase = f % 36;
    if (gemPhase >= 14 && gemPhase <= 22) {
      dot(9, 13, "#ffffff");
      if (gemPhase >= 16 && gemPhase <= 20) {
        dot(8, 13, "#a8f4ff");
        dot(10, 13, "#a8f4ff");
        dot(9, 12, "#a8f4ff");
        dot(9, 14, "#a8f4ff");
      }
    }
    // 切っ先のキラリ
    if (f >= 12 && f <= 17) {
      dot(19, 3, "#ffffff");
      dot(18, 2, "#b8e8ff");
      dot(20, 4, "#b8e8ff");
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
return equip_silver_sword_8bit;
},
function(){
const equip_flame_wand_8bit = (() => {
  // 炎のワンド 12fps・48コマ
  const S = 24, N = 48;
  const K = "#2b1414";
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
    B: "#8a4822", b: "#c8743a", d: "#592b14",
    G: "#f6c630", g: "#fff298", D: "#be7a14",
    R: "#e21f38", r: "#ff6670", p: "#ffd4d8", m: "#961228",
    F: "#ff4818", O: "#ffa61e", Y: "#fff288"
  };

  const wand = [
    "......gG...rr...",
    ".....gGGRRpRRm..",
    "......GGRRRRRm..",
    ".......GGRRRmm..",
    "........DGRGG...",
    ".......bD..DGg..",
    "......bB...DGG..",
    ".....bB.....D...",
    "....bB..........",
    "...bB...........",
    "..gG............",
    ".GRm............",
    ".Rrm............"
  ];

  function scene(f) {
    art(3, 7, wand, pal);

    // ルビーの上で勢いよく揺れる二股の炎
    const sw = Math.round(Math.sin(f * Math.PI / 6));
    const tall = (f % 12 < 6) ? 1 : 0;
    const fx = 15, fy = 6;

    px(fx - 2, fy, pal.F);
    px(fx - 1, fy, pal.O);
    px(fx, fy, pal.Y);
    px(fx + 1, fy, pal.O);
    px(fx + 2, fy, pal.F);

    px(fx - 1, fy - 1, pal.F);
    px(fx, fy - 1, pal.Y);
    px(fx + 1, fy - 1, pal.F);

    px(fx + sw, fy - 2, pal.O);
    px(fx - (sw > 0 ? 1 : 0), fy - 2, pal.F);
    if (tall) {
      px(fx + sw, fy - 3, pal.Y);
      px(fx - sw, fy - 3, pal.F);
      px(fx + sw, fy - 4, pal.O);
    } else {
      px(fx, fy - 3, pal.O);
      px(fx + 1, fy - 2, pal.F);
    }

    // ルビーの輝き
    if (f % 24 < 10) {
      dot(13, 8, "#ffffff");
    }
    // 舞い上がる火の粉
    const e1 = f % 24;
    if (e1 < 16) {
      dot(18 - (e1 % 2), 6 - Math.floor(e1 / 4), e1 < 9 ? "#ffae24" : "#ff4a18");
    }
    const e2 = (f + 12) % 24;
    if (e2 < 14) {
      dot(12 + (e2 % 2), 5 - Math.floor(e2 / 5), "#ffe878");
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
return equip_flame_wand_8bit;
},
function(){
const equip_ice_staff_8bit = (() => {
  // 氷の大杖 12fps・48コマ
  const S = 24, N = 48;
  const K = "#192442";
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
    W: "#eff8ff", L: "#b4cbe8", M: "#7892b8", D: "#4a6085",
    C: "#4cd8ff", c: "#b8f8ff", B: "#1e88dc", w: "#ffffff"
  };

  const staff = [
    ".........W......",
    "........WM......",
    "........ML.....M",
    "........L.....LM",
    "........L....LMD",
    ".......WM...MMD.",
    "......WMD..MD...",
    ".....WMD..D.....",
    "....WMD.........",
    "...WMD..........",
    "..WMD...........",
    ".WMD............",
    "WMD.............",
    "MD.............."
  ];

  const gemNarrow = [
    "..c..",
    ".wcB.",
    ".cCB.",
    ".CBB.",
    "..B.."
  ];
  const gemWide = [
    "..c..",
    ".wcC.",
    "wcCCB",
    ".CCBB",
    "..B.."
  ];

  function scene(f) {
    art(3, 6, staff, pal);

    // 浮遊して回転する六角の氷結晶
    const phase = f % 24;
    const wide = phase < 12;
    const bob = (phase >= 6 && phase < 18) ? 1 : 0;
    art(13, 3 + bob, wide ? gemWide : gemNarrow, pal);

    // 結晶のきらめき
    if (f % 16 < 6) {
      dot(14, 4 + bob, "#ffffff");
    }

    // 周囲にきらめく冷気の粒
    const s1 = f % 24;
    if (s1 < 12) {
      dot(19, 3 + (s1 % 3), s1 < 6 ? "#ffffff" : "#80e8ff");
    }
    const s2 = (f + 10) % 24;
    if (s2 < 12) {
      dot(9, 4 + Math.floor(s2 / 4), s2 < 6 ? "#b8f8ff" : "#4cd8ff");
    }
    const s3 = (f + 18) % 24;
    if (s3 < 10) {
      dot(20, 11 - Math.floor(s3 / 4), "#c8f8ff");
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
return equip_ice_staff_8bit;
},
function(){
const equip_iron_kite_shield_8bit = (() => {
  // 鉄の騎士盾 12fps・36コマ
  const S = 24, N = 36;
  const K = "#161e36";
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
    L: "#dceaff", M: "#98aecf", D: "#5a6e92",
    B: "#1e5ec8", b: "#327be6", d: "#123b84",
    W: "#f4f8ff", w: "#c8dcf8",
    G: "#f6c430", g: "#fff298", o: "#c08214"
  };

  const shield = [
    "..LLLLLLLLLLL..",
    ".LLMMWWWWWMMLL.",
    "LLMMbbbWbbbMMLL",
    "LMbbbbWWWbbbbML",
    "LMbbbbWWWbbbbML",
    "LMbWWWGgGWWWbML",
    "LMWWWWGgGWWWwML",
    "LMbWWWoGoWWWbML",
    "LMbbBBWWWBBbbML",
    "LMbbbBWWWBbbbMD",
    "LMbbbBWWWBbbbMD",
    ".DMbbBWWWBbbMD.",
    ".DMdBBWWWBdMD..",
    "..DMdBWWWBdMD..",
    "...DMdWWWdMD...",
    "....DMMwMMD....",
    ".....DMMMD.....",
    "......DDD......"
  ];

  function scene(f) {
    art(4, 3, shield, pal);

    // 盾面を滑らかに横切る金属ハイライト
    const t = f % 36;
    if (t < 20) {
      const k = t - 2;
      for (let j = 0; j < 14; j++) {
        const x = 4 + k - Math.floor(j * 0.45);
        const y = 4 + j;
        if (x >= 5 && x <= 17 && y >= 4 && y <= 18) {
          const i = y * S + x;
          if (g[i] && g[i] !== K) {
            const c = g[i];
            if (c === pal.L || c === pal.W || c === pal.g) dot(x, y, "#ffffff");
            else dot(x, y, "#d4e8ff");
          }
        }
      }
    }

    // 中央の金ボスのきらめき
    if (f >= 10 && f <= 14) {
      dot(11, 8, "#ffffff");
      dot(11, 9, "#fff6c0");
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
return equip_iron_kite_shield_8bit;
},
function(){
const equip_battle_hammer_8bit = (() => {
  // 鉄の戦槌 12fps・32コマ
  const S = 24, N = 32;
  const K = "#221a1a";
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
    W: "#eff6ff", L: "#b8cae4", M: "#788cae", D: "#485876",
    B: "#8a4e26", b: "#c27a42", d: "#542d16"
  };

  const hammer = [
    ".......WWLL......",
    "......WLLMMLL....",
    ".....WLLMMMMML...",
    "......LLMMMMMML..",
    ".......LMMMMDMDL.",
    "......dBMMMMDMMDL",
    ".....dBbDMMMDMMDL",
    "....dBbD.DMMDDMD.",
    "...dBbD...DMMDD..",
    "...bBD.....DDD...",
    "..bBD............",
    ".LLD.............",
    "LLMD.............",
    ".MD.............."
  ];

  function scene(f) {
    const sw = (f >= 16 && f < 22) ? 1 : 0;
    art(3, 5 - sw, hammer, pal);

    // 鉄の角に鋭い光沢が走る
    const t = f % 20;
    if (t < 8) {
      if (t <= 4) {
        dot(10 + t, 5 - sw + (t > 2 ? 1 : 0), "#ffffff");
      }
      if (t >= 2 && t <= 6) {
        dot(10, 5 - sw, "#ffffff");
        dot(11, 5 - sw, "#dff0ff");
        dot(10, 4 - sw, "#dff0ff");
        dot(10, 6 - sw, "#dff0ff");
      }
    }
    if (f >= 22 && f <= 26) {
      dot(17, 10 - sw, "#ffffff");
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
return equip_battle_hammer_8bit;
},
function(){
const equip_crossbow_wood_8bit = (() => {
  // 木のクロスボウ 12fps・36コマ
  const S = 24, N = 36;
  const K = "#241612";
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
    B: "#9a5628", b: "#d48844", d: "#5c2e14",
    L: "#e8f2ff", M: "#92a8c8", D: "#506280",
    W: "#ffffff", R: "#e42e3c", r: "#a01828",
    G: "#f4c032"
  };

  // 木製ストック＋前方の鋼の弓幹＋太い矢じりのボルト矢（弦はpostで細く真っ直ぐ張る）
  const bow = [
    "...LM.........WW.",
    "...LLM.......WLW.",
    "....LM......WLLM.",
    ".....LM....MMM...",
    "......LM..MM.....",
    ".......LMMM......",
    ".......MMMD......",
    "......bBBbMM.....",
    ".....bBRRb.MD....",
    "....bB.rR...MD...",
    "...bB........MD..",
    "..bB..........MD.",
    ".dG...........MM.",
    "dBd............MD"
  ];

  function scene(f) {
    art(3, 5, bow, pal);

    // 細くピンと張った弦（弓の両端から中央の赤い矢羽まで直線）
    const tw = (f % 18 < 4) ? (f % 2) : 0;
    const strColor = tw ? "#9cb4d6" : "#4f5e78";
    // 上の弓端(6,5) → 引き位置(10,13)
    const up = [[6,6],[7,7],[7,8],[8,9],[8,10],[9,11],[9,12],[10,13]];
    for (const [x, y] of up) dot(x, y, strColor);
    // 下の弓端(18,18) → 引き位置(10,13)
    const dn = [[17,18],[16,17],[15,17],[14,16],[13,15],[12,14],[11,14],[10,13]];
    for (const [x, y] of dn) dot(x, y, strColor);

    // 矢じりのキラリ（斜め走査）
    const p = f % 24;
    if (p < 9) {
      const x = 11 + p;
      const y = 13 - p;
      if (x <= 18 && y >= 5) dot(x, y, "#ffffff");
    }
    if (p >= 11 && p <= 17) {
      dot(18, 5, "#ffffff");
      if (p >= 13 && p <= 15) {
        dot(17, 5, "#c8ecff");
        dot(19, 5, "#c8ecff");
        dot(18, 4, "#c8ecff");
        dot(18, 6, "#c8ecff");
      }
    }
    // 弓幹の反射光
    if (f >= 24 && f <= 30) {
      dot(6, 5, "#ffffff");
      dot(18, 17, "#d8f0ff");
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
return equip_crossbow_wood_8bit;
}
]);
