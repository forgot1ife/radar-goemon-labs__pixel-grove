window.pixelBatch("6651-8bit",[
function(){
const compass_quest_marker_8bit = (() => {
  // 目的を指す黄金クエスト針 12fps・48コマ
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
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const pal = {
    H: "#fff4a8",
    G: "#f5b82e",
    M: "#c67818",
    B: "#4284e8",
    N: "#244ca8",
    D: "#182e70"
  };

  const disc = [
    ".......HH.......",
    "......HGGH......",
    "...HHHGGGGHHH...",
    "..HGGDDDDDDGGH..",
    "..GGDBBBBBBDGG..",
    ".GGDBBNNNNBBDGG.",
    ".GGDBNNNNNNBDGG.",
    "HGGDBNNNNNNBDGGH",
    "HGGDBNNNNNNBDGGH",
    ".GGDBNNNNNNBDGG.",
    ".GGDBBNNNNBBDGG.",
    "..GGDBBBBBBDGG..",
    "..MGGDDDDDDGGM..",
    "...MMMGGGGMMM...",
    "......MGGM......",
    ".......MM......."
  ];

  // 8方向のくっきり太い黄金矢印（0番の右上基準）
  const apal = { K: "#2e180c", W: "#fff8c4", G: "#ffd038", M: "#d48418" };
  const arrows = [
    // 0: NE (右上・アイコン標準ポーズ)
    [
      "....KKKKK",
      "...KWWGGK",
      "....KGGGK",
      "...KWGKGK",
      "..KWGGK.K",
      ".KWGKM...",
      "KGGKM....",
      ".KKK....."
    ],
    // 1: E (右)
    [
      ".....KK..",
      "....KWGK.",
      "KKKKKKKKK",
      "KWWGGGGWK",
      "KMMMMMMMM",
      "....KMGK.",
      ".....KK.."
    ],
    // 2: SE (右下)
    [
      ".KKK.....",
      "KGGKM....",
      ".KWGKM...",
      "..KWGGK.K",
      "...KWGKGK",
      "....KGGGK",
      "...KWWGGK",
      "....KKKKK"
    ],
    // 3: S (下)
    [
      "..KKK..",
      "..KWG..",
      "..KMG..",
      "KKKMGKK",
      "KWWGGMK",
      ".KGGMK.",
      "..KMK..",
      "...K..."
    ],
    // 4: SW (左下)
    [
      ".....KKK.",
      "....MKGGK",
      "...MKGWK.",
      "K.KGGWK..",
      "KGKGWK...",
      "KGGGK....",
      "KGGWWK...",
      "KKKKK...."
    ],
    // 5: W (左)
    [
      "..KK.....",
      ".KGWK....",
      "KKKKKKKKK",
      "KWGGGGWWK",
      "MMMMMMMMK",
      ".KGMK....",
      "..KK....."
    ],
    // 6: NW (左上)
    [
      "KKKKK....",
      "KGGWWK...",
      "KGGGK....",
      "KGKGWK...",
      "K.KGGWK..",
      "...MKGWK.",
      "....MKGGK",
      ".....KKK."
    ],
    // 7: N (上)
    [
      "...K...",
      "..KMK..",
      ".KGGMK.",
      "KWWGGMK",
      "KKKMGKK",
      "..KMG..",
      "..KWG..",
      "..KKK.."
    ]
  ];

  function scene(f) {
    const ox = 4, oy = 4;
    art(ox, oy, disc, pal);

    // 矢印方向：0..11と36..47は右上、12..35で軽やかに一周回転
    let dir = 0;
    if (f >= 12 && f < 36) {
      dir = Math.floor((f - 12) / 3) % 8;
    }
    const ar = arrows[dir];
    const ax = Math.floor((S - ar[0].length) / 2);
    const ay = Math.floor((S - ar.length) / 2);
    art(ax, ay, ar, apal);

    // 目的地をぴたりと指したときの輝き
    if (dir === 0) {
      const gl = f % 12;
      if (gl < 6) {
        dot(16, 6, "#ffffff");
        dot(17, 5, "#fff4a8");
      }
      if (gl >= 3 && gl < 9) {
        dot(18, 6, "#ffd038");
        dot(16, 4, "#ffd038");
      }
    }
    // 金枠の方位ポイントが順番にきらめく
    const rim = Math.floor(f / 6) % 4;
    const pts = [[11, 4], [19, 11], [11, 19], [4, 11]];
    dot(pts[rim][0], pts[rim][1], "#ffffff");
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
return compass_quest_marker_8bit;
},
function(){
const wooden_cable_gondola_8bit = (() => {
  // 山の赤い空中ロープウェイゴンドラ 12fps・48コマ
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
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const pal = {
    W: "#fff8eb",
    C: "#e8dec8",
    B: "#5ea8ef",
    b: "#2a69b5",
    L: "#d2f0ff",
    R: "#e24242",
    r: "#a6222a",
    M: "#8894aa",
    m: "#4a5366",
    G: "#ffe26a"
  };

  // 斜めの鋼索からしっかり吊るされた可愛い赤と白の箱型ゴンドラ
  const cabin = [
    "...MGGM...",
    "....mm....",
    ".WWWWWWWW.",
    "WWCCCCCCWW",
    "WLLbWWLLbW",
    "WBBbWWBBbW",
    "WbbbWWbbbW",
    "CCCCCCCCCC",
    "RRRRRRRRRR",
    "RRWWRRWWrr",
    "RrrrrrrrrR",
    ".rrrrrrrr."
  ];

  function scene(f) {
    // 画面を斜めに横切る細い鋼索（x=3..20で幅20px以内に収め、しっかり傾斜）
    for (let x = 3; x <= 20; x++) {
      const cy = 7 - Math.floor((x - 3) / 4);
      px(x, cy, "#a6b2c6");
    }

    // ゆらりと滑らかに横移動（行き来ループ）
    const t = f * Math.PI * 2 / N;
    const gx = 7 + Math.round(Math.sin(t) * 2.0);
    const cableY = 7 - Math.floor((gx + 4 - 3) / 4);
    const sway = Math.round(Math.sin(t * 2) * 0.6);

    art(gx, cableY + 2 + (sway > 0 ? 1 : 0), cabin, pal);

    // 窓ガラスに光の反射が流れる
    const gl = f % 24;
    const wy = cableY + 6 + (sway > 0 ? 1 : 0);
    if (gl < 10) {
      px(gx + 1 + Math.floor(gl / 3), wy, "#ffffff");
    } else if (gl >= 12 && gl < 22) {
      px(gx + 6 + Math.floor((gl - 12) / 3), wy, "#ffffff");
    }

    // 風の流れと金属の小さな粒
    const w = f % 24;
    if (w < 16) dot(Math.max(3, gx - 2), cableY + 10 + (w % 3), "#8ec8f5");
    if ((f + 12) % 24 < 12) dot(Math.min(20, gx + 11), cableY + 7, "#ffe46b");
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
return wooden_cable_gondola_8bit;
},
function(){
const brick_bakery_oven_hut_8bit = (() => {
  // 煙突から煙立つレンガのパン窯小屋 12fps・48コマ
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
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const pal = {
    L: "#ee724d",
    B: "#c8462c",
    D: "#8a291d",
    S: "#c5cede",
    s: "#7d889e",
    G: "#62b546",
    F: "#421e14",
    Y: "#ffe875",
    O: "#ff9324",
    E: "#e64a1c",
    P: "#f7c96a"
  };

  const hut = [
    "..SS............",
    "..BB............",
    "..BD.LLLLLL.....",
    "..BDLLBBDBBBL...",
    ".BBLBBDDBBBDLD..",
    ".BLLDSSSSSBDBBD.",
    "LBBBSFFFFFSBPPD.",
    "BBDDSFOOOFSBPPD.",
    "BBDBSFOYOFSSDDD.",
    "BDDSSYYYYYSGSDD.",
    "SSSSsSSSSSsSsSS.",
    "sssssssssssssss."
  ];

  function scene(f) {
    const ox = 4, oy = 9;
    art(ox, oy, hut, pal);

    // 窯の中で揺れる温かな火
    const fl = Math.floor(f / 4) % 4;
    const fy = oy + 6;
    px(ox + 6, fy + 1, "#ff9324");
    px(ox + 7, fy + (fl % 2 === 0 ? 0 : 1), "#ffe875");
    px(ox + 8, fy + (fl === 1 || fl === 2 ? 0 : 1), "#fff6ba");
    px(ox + 9, fy + 1, "#e64a1c");
    if (fl === 0 || fl === 3) px(ox + 7, fy + 2, "#fff6ba");
    else px(ox + 8, fy + 2, "#fff6ba");

    // 煙突からぽこぽこ昇る丸い白煙
    for (let k = 0; k < 3; k++) {
      const p = (f + k * 16) % 48;
      const sx = 7 + Math.floor(p / 16);
      const sy = 7 - Math.floor(p / 8);
      if (sy < 2 || sy > 8) continue;
      const rim = p < 28 ? "#9098b8" : "#b8bfd6";
      dot(sx, sy, "#ffffff");
      dot(sx + 1, sy, "#ffffff");
      dot(sx, sy - 1, rim);
      if (p > 8 && p < 38) {
        dot(sx - 1, sy, rim);
        dot(sx + 2, sy, rim);
        dot(sx + 1, sy - 1, "#ffffff");
      }
      if (p > 16 && p < 34) {
        dot(sx, sy + 1, rim);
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
return brick_bakery_oven_hut_8bit;
},
function(){
const emerald_buckler_shield_8bit = (() => {
  // 翠玉をはめた丸い小型バックラー 12fps・48コマ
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
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const pal = {
    W: "#ffffff",
    L: "#dde8f5",
    M: "#9fb2c9",
    D: "#637794",
    S: "#384660",
    G: "#ffe066",
    g: "#b87a1c",
    E: "#42e88c",
    e: "#19945a",
    H: "#c4ffd8",
    h: "#ffffff"
  };

  // 丸みのある3/4銀バックラー＋黄金ベゼルのエメラルド宝石＋均等な鋲
  const shield = [
    ".....LLLLLL.....",
    "...LLWLMLLMMD...",
    "..LWLLMWMMWMMD..",
    ".LWLLMMMMMMMWMS.",
    ".LMWMMMGGGGMMMS.",
    "LWLMMMGHEEGMMMDS",
    "LLWMMMGhEEGMMMDS",
    "LMWMMMGeeeGMMMDS",
    "LMMMMMMgggMMMDDS",
    ".MMWMMMMMMMDDMS.",
    ".MWMMMMMMMDWMDS.",
    "..MMMMDDDDDMDSS.",
    "...MMDDWDDDSSS..",
    ".....DSSSSSS...."
  ];

  function scene(f) {
    const ox = 4, oy = 5;
    art(ox, oy, shield, pal);

    // 盾面を斜めに走る銀の艶
    const sweep = (f % 24) - 4;
    for (let j = 0; j < 14; j++) {
      const sx = ox + sweep + Math.floor(j * 0.5);
      const sy = oy + j;
      if (sx >= 4 && sx <= 19 && sy >= 5 && sy <= 18) {
        const cur = g[sy * S + sx];
        if (cur === "#9fb2c9" || cur === "#dde8f5") px(sx, sy, "#f4f9ff");
      }
    }

    // エメラルド宝石のきらめき
    if ((f % 16) < 6) {
      px(ox + 7, oy + 5, "#ffffff");
      px(ox + 8, oy + 6, "#c4ffd8");
    }

    // 盾の外周から離れてきらりと走る防御の緑光アーク
    const phase = (f * Math.PI * 2) / N;
    for (let k = 0; k < 4; k++) {
      const a1 = -1.0 + phase + k * 0.16;
      const x1 = Math.round(11.5 + Math.cos(a1) * 9.6);
      const y1 = Math.round(11.5 + Math.sin(a1) * 9.0);
      if (x1 >= 2 && x1 <= 21 && y1 >= 2 && y1 <= 21) {
        dot(x1, y1, k === 1 ? "#c4ffd8" : "#2be07a");
      }
      const a2 = a1 + Math.PI;
      const x2 = Math.round(11.5 + Math.cos(a2) * 9.6);
      const y2 = Math.round(11.5 + Math.sin(a2) * 9.0);
      if (x2 >= 2 && x2 <= 21 && y2 >= 2 && y2 <= 21) {
        dot(x2, y2, k === 1 ? "#ffffff" : "#2be07a");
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
return emerald_buckler_shield_8bit;
},
function(){
const dewdrop_fern_fiddlehead_8bit = (() => {
  // くるんと巻く若緑のゼンマイ芽 12fps・48コマ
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
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const pal = {
    L: "#c0f564",
    G: "#6ed03a",
    M: "#3c9a2e",
    D: "#1b4d22",
    B: "#8f5b34",
    b: "#5e361c",
    W: "#ffffff",
    C: "#8ae6ff",
    c: "#3596e8"
  };

  // くっきり渦を巻いたゼンマイ芽の螺旋溝＋右下に揺れる朝露
  const fernA = [
    "...LLLLLLL...",
    ".LLGGGGGGGL..",
    "LGGMDDDDDMGL.",
    "GGMDLLLLLDMGL",
    "GGMDLGDDLDMGG",
    "LGMGLDGGDGMG.",
    ".LGMGDDDDGM..",
    "..LLGGGGGLL.C",
    "....GGMM...WC",
    "...LGGMM...cc",
    "...LGGM......",
    "...GMDD......",
    "...GMDMD.....",
    "..BBGMDBBB...",
    ".BbbBbbBbbB.."
  ];

  const fernB = [
    "..LLLLLLL....",
    ".LLGGGGGGL...",
    "LGGMDDDDDMGL.",
    "GGMDLLLLLDMG.",
    "GGMDLGDDLDMGL",
    "LGMGLDGGDGMG.",
    ".LGMGDDDDGM..",
    "..LLGGGGGL...",
    "....GGMM...C.",
    "...LGGMM..WC.",
    "...LGGM...cc.",
    "...GMDD......",
    "...GMDMD.....",
    "..BBGMDBBB...",
    ".BbbBbbBbbB.."
  ];

  function scene(f) {
    // 春の息吹でゆっくり伸び縮み
    const phase = Math.floor(f / 12) % 4;
    const stretch = phase === 1 || phase === 2;
    const ox = 5, oy = stretch ? 4 : 5;
    art(ox, oy, stretch ? fernA : fernB, pal);

    // 地面は常にどっしり固定
    art(ox, 18, [
      "..BBGMDBBB...",
      ".BbbBbbBbbB.."
    ], pal);

    // 先端の朝露のきらめき
    if ((f % 16) < 8) {
      px(ox + (stretch ? 11 : 10), oy + (stretch ? 8 : 9), "#ffffff");
      dot(ox + 13, oy + 6, "#d9f7ff");
    }

    // 舞い上がる春の光粒
    const p1 = f % 24;
    if (p1 < 18) dot(4 + (p1 > 9 ? 1 : 0), 15 - Math.floor(p1 / 3), p1 < 6 ? "#fff6b0" : "#c0f564");
    const p2 = (f + 12) % 24;
    if (p2 < 16) dot(17, 14 - Math.floor(p2 / 4), "#c0f564");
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
return dewdrop_fern_fiddlehead_8bit;
},
function(){
const star_gazer_astronomer_8bit = (() => {
  // 望遠鏡を抱える星見の天文学者 12fps・48コマ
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
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const pal = {
    N: "#385296",
    n: "#223264",
    G: "#ffd84d",
    g: "#c8861e",
    P: "#f5c49e",
    B: "#7a4e32",
    W: "#c4ecff",
    E: "#221828",
    R: "#a36b42"
  };

  // 先が左へくいっと反った帽子＋丸眼鏡の学者＋真鍮望遠鏡
  const body = [
    ".NNN...........",
    "..NNnNN........",
    "..NNGNN........",
    ".nNNNNNn...GGG.",
    "NNNGGGGNN.GWWGG",
    "nNNNNNNn.gGgGG.",
    "..BPPWE.GGgGG..",
    "..BBPPPGgGG....",
    "..nNNPPGGn.....",
    ".nNNGNNnNn.....",
    ".nNNNNNNNnn....",
    ".nNNnNnGNNn....",
    ".nNNNNNNNnn....",
    "..GGGGGGGG.....",
    "..RR....RR....."
  ];

  function scene(f) {
    // 静かに星を覗く呼吸
    const bob = (Math.floor(f / 12) % 2 === 1) ? 1 : 0;
    const ox = 4, oy = 6 + bob;
    art(ox, oy, body, pal);

    // 脚と靴は地面に固定
    art(ox, 20, [
      "..RR....RR....."
    ], pal);

    // 頭上できらめく金星（4芒星）
    const tw = Math.floor(f / 6) % 4;
    const sx = 17, sy = 4;
    if (tw === 0 || tw === 2) {
      dot(sx, sy, "#ffffff");
      dot(sx - 1, sy, "#ffd84d");
      dot(sx + 1, sy, "#ffd84d");
      dot(sx, sy - 1, "#ffd84d");
      dot(sx, sy + 1, "#ffd84d");
    } else if (tw === 1) {
      dot(sx, sy, "#fff8b8");
      dot(sx - 1, sy, "#ffd84d");
      dot(sx + 1, sy, "#ffd84d");
      dot(sx, sy - 1, "#fff8b8");
      dot(sx, sy + 1, "#fff8b8");
      dot(sx - 2, sy, "#e8a82e");
      dot(sx + 2, sy, "#e8a82e");
      dot(sx, sy - 2, "#e8a82e");
      dot(sx, sy + 2, "#e8a82e");
    } else {
      dot(sx, sy, "#fff6a8");
      dot(sx - 1, sy, "#e8a82e");
      dot(sx + 1, sy, "#e8a82e");
      dot(sx, sy - 1, "#e8a82e");
      dot(sx, sy + 1, "#e8a82e");
    }

    // マントの星と望遠鏡レンズがわずかに瞬く
    if ((f % 24) < 8) px(ox + 12, oy + 4, "#ffffff");
    if ((f + 8) % 24 < 8) px(ox + 4, oy + 9, "#fff6b0");
    if ((f + 16) % 24 < 6) dot(14, 3, "#ffe47a");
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
return star_gazer_astronomer_8bit;
},
function(){
const upload_cloud_arrow_8bit = (() => {
  // 雲へ昇るアップロードアイコン 12fps・48コマ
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
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const pal = {
    W: "#effaff",
    L: "#8cd8ff",
    B: "#4298eb",
    D: "#2464b8"
  };

  // 左右バランスのとれたふっくら青い雲
  const cloud = [
    ".......WWWWWW.....",
    "......WLLLLLLW....",
    "..WWWWLLLLLLLLW...",
    ".WWLLLLBBBBBBBBW..",
    ".WLLLBBBBBBBBBBBW.",
    "WLLBBBBBBBBBBBBBDW",
    "LLBBBBBBBBBBBBBBDD",
    "LLBBBBBBBBBBBBBBDD",
    "LBBBBBBBBBBBBBBBDD",
    ".DBBBBBBBBBBBBBDD.",
    "..DDDDDDDDDDDDDD.."
  ];

  // 雲の中でくっきり浮き立つ縁付き上向き矢印
  const arrow = [
    "...KK...",
    "..KWWK..",
    ".KWWWWK.",
    "KWWWWWWK",
    "KcWccWcK",
    ".KWWWWK.",
    "..KccK..",
    "..KWWK..",
    "..KccK..",
    "...KK..."
  ];

  function scene(f) {
    const ox = 3, oy = 6;
    art(ox, oy, cloud, pal);

    // 矢印がすっと上昇し、完了時に光輪が弾ける
    let ay = 9;
    if (f >= 6 && f < 22) {
      ay = 11 - Math.floor(((f - 6) / 16) * 4);
    } else if (f >= 22 && f < 30) {
      ay = 7;
    } else if (f >= 30 && f < 40) {
      ay = 7 + Math.floor(((f - 30) / 10) * 3);
    } else if (f >= 40) {
      ay = 10 - (f >= 44 ? 1 : 0);
    }
    art(8, ay, arrow, { K: "#1d3d78", W: "#ffffff", c: "#cce6f8" });

    // 完了時のきらめく光輪
    if (f >= 20 && f < 36) {
      const p = f - 20;
      if (p < 8) {
        dot(11, 4, "#ffffff");
        dot(12, 4, "#ffffff");
        dot(8, 5, "#4298eb");
        dot(15, 5, "#4298eb");
      } else {
        dot(10, 3, "#ffd84d");
        dot(13, 3, "#ffd84d");
        dot(7, 4, "#4298eb");
        dot(16, 4, "#4298eb");
      }
    }
    // 右下のきらめき点
    if ((f % 16) < 8) dot(19, 17, "#4298eb");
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
return upload_cloud_arrow_8bit;
},
function(){
const otter_floating_clam_8bit = (() => {
  // 仰向けで貝を叩くラッコ 12fps・48コマ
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
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const pal = {
    B: "#c48458",
    b: "#8c5230",
    C: "#f7e0c6",
    E: "#241724",
    P: "#ff9ab8",
    p: "#d45a80",
    R: "#adb8c9",
    r: "#687388"
  };

  // 仰向けで丸い耳・ピンクの貝殻・小さな石を持った可愛いラッコ
  const otterDown = [
    "............bb..b.",
    "......PPr...BCCCb.",
    ".....PPPPR..CECEB.",
    ".bb..pPPpCC.CCECC.",
    "BBBB.bBBCCC.CCCCC.",
    "bBBBBBBBBCCBBCCCB."
  ];

  const otterUp = [
    ".......RR...bb..b.",
    "......Prr...BCCCb.",
    ".....PPPP...CECEB.",
    ".bb..pPPpCC.CCECC.",
    "BBBB.bBBCCC.CCCCC.",
    "bBBBBBBBBCCBBCCCB."
  ];

  function scene(f) {
    // ぷかぷか波に揺れる
    const bob = (Math.floor(f / 12) % 2 === 1) ? 1 : 0;
    const tapCycle = f % 24;
    const armUp = tapCycle >= 4 && tapCycle < 10;
    const ox = 3, oy = 8 + bob;
    art(ox, oy, armUp ? otterUp : otterDown, pal);

    // 叩いた瞬間の小さな白い衝撃点
    if (tapCycle === 10 || tapCycle === 11) {
      dot(ox + 9, oy, "#ffffff");
      dot(ox + 10, oy - 1, "#fff6b0");
    }

    // 波打つ青い水面（ラッコが波間に浸かってぷかぷか浮かぶ形）
    for (let x = 3; x <= 20; x++) {
      const crest = ((x + Math.floor(f / 4)) % 6) < 2;
      const topY = crest ? 13 : 14;
      const botY = ((x + 2) % 6 < 3) ? 16 : 17;
      px(x, topY, crest ? "#a6ecff" : "#5ec0ff");
      for (let y = topY + 1; y <= botY; y++) {
        px(x, y, y < 16 ? "#338ae0" : "#1d50a0");
      }
    }
    // 左右の端を波らしく丸く
    g[13 * S + 3] = "";
    g[17 * S + 3] = "";
    g[13 * S + 20] = "";
    g[17 * S + 20] = "";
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
return otter_floating_clam_8bit;
},
function(){
const steaming_pork_bun_8bit = (() => {
  // ふっくら割れた熱々肉まん 12fps・48コマ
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
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const pal = {
    W: "#ffffff",
    L: "#edf1f9",
    M: "#c6d1e3",
    D: "#94a2bc",
    O: "#f59d38",
    R: "#b84e1c",
    P: "#e8d4ad",
    p: "#b39972"
  };

  // ふっくら丸みと渦巻きひだ・肉餡が覗く熱々肉まん
  const bunNormal = [
    ".....WWOROWW....",
    "...WWLMWRWMLWW..",
    "..WWMLWWRWWLMWW.",
    ".WWMWWLLLLLWWMLW",
    "WWWWWLLLLLLLLLMM",
    "WWWWLLLLLLLLLMMM",
    "WWWLLLLLLLLLMMMM",
    ".WMMLLLLLLMMMMM.",
    "..DDDDDDDDDDDD..",
    ".PPPPPPPPPPPPPP.",
    "..pppppppppppp.."
  ];

  const bunSquish = [
    "....WWWOROWWW...",
    "..WWLMWRRWMLWWW.",
    ".WWMWWLLLLLWWMLW",
    "WWWWWLLLLLLLLLMM",
    "WWWWLLLLLLLLLMMM",
    "WWWLLLLLLLLLMMMM",
    ".WMMLLLLLLMMMMM.",
    "..DDDDDDDDDDDD..",
    ".PPPPPPPPPPPPPP.",
    "..pppppppppppp.."
  ];

  function scene(f) {
    // 全体がもっちり弾む
    const squish = (f % 24) >= 14 && (f % 24) < 20;
    const ox = 4;
    const oy = squish ? 11 : 10;
    art(ox, oy, squish ? bunSquish : bunNormal, pal);

    // 敷き紙の底をピタッと揃える
    art(ox, 19, [
      ".PPPPPPPPPPPPPP.",
      "..pppppppppppp.."
    ], pal);

    // てっぺんのひだからほわほわ昇る湯気
    for (let k = 0; k < 3; k++) {
      const p = (f + k * 16) % 48;
      const sx = 11 + Math.round(Math.sin(p * 0.25 + k) * 1.1);
      const sy = 9 - Math.floor(p / 7);
      if (sy < 3 || sy > 9) continue;
      const rim = p < 28 ? "#8e96b8" : "#b4bdd6";
      dot(sx, sy, "#ffffff");
      dot(sx + 1, sy, "#ffffff");
      dot(sx, sy - 1, rim);
      if (p > 8 && p < 34) {
        dot(sx - 1, sy, rim);
        dot(sx + 2, sy, rim);
        dot(sx + 1, sy - 1, "#ffffff");
      }
      if (p > 14 && p < 30) {
        dot(sx, sy + 1, rim);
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
return steaming_pork_bun_8bit;
},
function(){
const flexed_bicep_spark_8bit = (() => {
  // 力こぶが光る元気な腕 12fps・48コマ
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
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const pal = {
    W: "#fff2df",
    L: "#ffd2a8",
    M: "#f09f68",
    D: "#bd663c",
    R: "#e24242",
    r: "#a6222a",
    B: "#ffffff"
  };

  // 指の節と親指がわかる握り拳＋紅白リストバンド＋ぷっくり力こぶ
  const armRelax = [
    "...........LMLML.",
    "..........MWLMMMD",
    "..........MDMMDD.",
    "...........RRRRRR",
    "...........BBBBBB",
    "...LLMMM...LMMMMD",
    "..LWWLLMM..LMMMMD",
    "RLLWLLMMMM.LMMMMD",
    "RLLLLMMMMMMLMMMMD",
    "RLLLMMMMMMMDMMMMD",
    "rLLLMMMMMMMDMMMMD",
    ".rLLMMMMMMMMMMMD.",
    "..rDDDDDDDDDDDD.."
  ];

  const armFlex = [
    "..........LMLML..",
    ".........MWLMMMD.",
    ".........MDMMDD..",
    "..........RRRRRR.",
    "...LLLL...BBBBBB.",
    "..LWWLLMM..LMMMMD",
    ".LLWLLMMMM.LMMMMD",
    "RLLLLMMMMMMLMMMMD",
    "RLLLMMMMMMMLMMMMD",
    "RLLLMMMMMMMDMMMMD",
    "rLLLMMMMMMMDMMMMD",
    ".rLLMMMMMMMMMMMD.",
    "..rDDDDDDDDDDDD.."
  ];

  function scene(f) {
    // ぐっと力を込めてぷっくり盛り上がる
    const flex = (f % 24) >= 8 && (f % 24) < 20;
    const ox = 3, oy = 6;
    art(ox, oy, flex ? armFlex : armRelax, pal);

    // 力こぶの真上から弾ける金の星・スパーク
    const sp = f % 24;
    if (sp >= 8 && sp < 20) {
      const bright = sp < 14 ? "#ffffff" : "#ffd84d";
      dot(7, 4, bright);
      dot(6, 5, "#ffd84d");
      dot(8, 5, "#ffd84d");
      dot(7, 6, "#ffd84d");
      dot(7, 5, "#fff8b8");
      dot(4, 7, "#ffd84d");
      dot(10, 7, "#ffe46b");
    } else if (sp < 6) {
      dot(7, 6, "#ffe46b");
      dot(5, 7, "#ffd84d");
      dot(9, 7, "#fff8b8");
    } else {
      dot(6, 6, "#ffd84d");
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
return flexed_bicep_spark_8bit;
}
]);
