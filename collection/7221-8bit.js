window.pixelBatch("7221-8bit",[
function(){
const glass_herb_keeper_pod_8bit = (() => {
  // 葉を新鮮に保つガラスのハーブ容器　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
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

  const PAL = {
    L: "#f2fafc",
    l: "#cfe3e8",
    s: "#99b3ba",
    d: "#68828a",
    W: "#ffffff",
    G: "#dff5fc",
    g: "#b6deed",
    b: "#81b5cc",
    Q: "#b3f3fa",
    q: "#6cd1de",
    u: "#389fb3",
    U: "#1b6d82",
    F: "#b2f078",
    f: "#74cc4b",
    e: "#44a138",
    E: "#276e2e",
    k: "#174520"
  };

  // 円筒形ガラス容器（x=6..17, y=3..20、輪郭込み x=5..18, y=2..21）
  const POD = [
    "....LLls....",
    ".LLllllssdd.",
    "bGGGGGGGGGGb",
    "bWGGGGGGGGgb",
    "bWGGGGGGGGgb",
    "bWGGGGGGGGgb",
    "bWGGGGGGGGgb",
    "bWGGGGGGGGgb",
    "bWGGGGGGGGgb",
    "bWGGGGGGGGgb",
    "bWGGGGGGGGgb",
    "bWGGGGGGGGgb",
    "bQQQQQQQQQQb",
    "buqqqqqqqqub",
    "bUuuuuuuuuUb",
    "bUUUUUUUUUUb",
    "llllllllssdd",
    ".sssssddddd."
  ];

  function scene(f) {
    art(6, 3, POD, PAL);

    // ゆらぐパセリ小枝（左右に1px未満の優しい揺れ）
    const ph = f * Math.PI / 24;
    const sw = Math.sin(ph) > 0.55 ? 1 : (Math.sin(ph) < -0.55 ? -1 : 0);

    // 茎（水中まで伸びる）
    for (let y = 11; y <= 17; y++) {
      dot(11, y, y >= 15 ? "#174520" : "#276e2e");
      if (y >= 12) dot(9, y, y >= 15 ? "#174520" : "#44a138");
      if (y >= 12) dot(14, y, y >= 15 ? "#174520" : "#276e2e");
    }

    // パセリの元気な緑の葉塊
    const leafRows = [
      "....FfF...",
      "..FfFfFe..",
      ".ffFfeffE.",
      ".eEeFfeee.",
      "..kEfEeEk.",
      "...e.e.k.."
    ];
    leafRows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === ".") continue;
        const dx = j <= 2 ? sw : 0;
        dot(7 + i + dx, 7 + j, PAL[ch]);
      }
    });

    // ガラス左面の縦ハイライトを葉の手前にわずかに透かす
    dot(7, 8, "#dff5fc");
    dot(7, 10, "#ffffff");
    dot(7, 13, "#dff5fc");

    // 水面（y=15）の広がる波紋リング
    const r = Math.floor((f % 24) / 6); // 0, 1, 2, 3
    for (let x = 7; x <= 16; x++) dot(x, 15, "#6cd1de");
    dot(11 - r, 15, "#edfeff");
    dot(12 + r, 15, "#edfeff");
    if (r >= 2) {
      dot(11 - r + 1, 15, "#389fb3");
      dot(12 + r - 1, 15, "#389fb3");
    }

    // みずみずしい葉のキラリ光
    const t = f % 24;
    if (t >= 2 && t <= 7) {
      dot(10 + sw, 8, "#ffffff");
      if (t >= 3 && t <= 5) {
        dot(9 + sw, 8, "#e8ffbd");
        dot(11 + sw, 8, "#e8ffbd");
      }
    }
    const t2 = (f + 14) % 24;
    if (t2 >= 2 && t2 <= 6) {
      dot(14 + sw, 10, "#ffffff");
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
return glass_herb_keeper_pod_8bit;
},
function(){
const hanging_macrame_hammock_8bit = (() => {
  // フリンジ揺れる吊り編み椅子　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
    }
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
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

  const PAL = {
    W: "#fffaf0",
    C: "#f5ebd8",
    c: "#e3cfb1",
    t: "#c7a882",
    b: "#9e7d5d",
    d: "#75573f",
    G: "#f2c85b",
    g: "#c99230",
    R: "#e39178",
    r: "#bf6952",
    k: "#8f4938"
  };

  // 丸い背もたれアーチとクッション付き座面フープ（幅14px・高さ6px）
  const CHAIR = [
    "...CCtCCtCC...",
    "..CcbtRRtbcC..",
    ".CtbCRRRRCbtC.",
    "WCcCRRRRRRCcCt",
    "CWCCtCCtCCttbb",
    ".ctbttttttbbd."
  ];

  function scene(f) {
    const ph = f * Math.PI / 24;
    const sway = Math.round(Math.sin(ph) * 1.1);
    const lag = Math.round(Math.sin(ph - 0.8) * 1.9);

    const topX = 11;
    const seatX = 5 + sway;

    // 広く開いたV字の吊り縄（内側が透明に抜けて吊り椅子だとひと目でわかる）
    line(topX, 4, seatX + 1, 12, "#e3cfb1");
    line(topX + 1, 4, seatX + 12, 12, "#c7a882");

    // 真鍮リング
    px(topX, 3, "#f2c85b");
    px(topX + 1, 3, "#c99230");
    px(topX, 4, "#fffaf0");
    px(topX + 1, 4, "#e3cfb1");

    // 編み込み椅子本体（y=10..15）
    art(seatX, 10, CHAIR, PAL);

    // 長く揺れる房飾りフリンジ（1本ずつ軽やかに分かれて揺れる）
    const baseCols = [1, 3, 5, 7, 9, 11];
    for (let i = 0; i < baseCols.length; i++) {
      const bx = seatX + baseCols[i];
      const by = 16;
      const len = (i === 0 || i === 5) ? 3 : 4;
      for (let k = 0; k < len; k++) {
        const off = k >= 2 ? lag : Math.round(lag * 0.45);
        const col = k === 0 ? "#b57d4d" : (k === len - 1 ? "#fffaf0" : (i % 2 === 0 ? "#e3cfb1" : "#c7a882"));
        px(bx + off, by + k, col);
      }
    }

    // そよ風の小さな線
    if (Math.sin(ph) > 0.35) {
      dot(2, 14, "#d8eaf7");
      dot(3, 14, "#d8eaf7");
    } else if (Math.sin(ph) < -0.35) {
      dot(20, 14, "#d8eaf7");
      dot(21, 14, "#d8eaf7");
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
return hanging_macrame_hammock_8bit;
},
function(){
const kendo_bogu_kote_8bit = (() => {
  // 藍染めの堅牢な剣道の小手　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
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

  const PAL = {
    I: "#82a8e3",
    B: "#4c72ba",
    b: "#2e4b8c",
    n: "#1d2f5e",
    k: "#121c38",
    H: "#f2cca0",
    L: "#d9a070",
    l: "#b5744a",
    m: "#8c5030",
    d: "#633521",
    r: "#d44457",
    R: "#992439"
  };

  // 手首〜藍染め刺し子筒（左下）
  const CUFF = [
    "....IBbnn..",
    "...IBbBnBn.",
    "..IBbBnbnBn",
    ".mIBbBnBnbn",
    "LmmBnbnBnkn",
    ".lmnbRrnkk.",
    "..ldmrnkk..",
    "...ddkkk..."
  ];

  // より厚みのある凛々しい小手頭（藍染布ドーム＋茶色の鹿革補強＋親指革）
  const FIST = [
    "..HLlm...",
    ".HLlmBB..",
    "IBBHLLlmB",
    "IBBLlmmdn",
    "BbLLmmdnn",
    "nbLmmddn.",
    ".nnmddn..",
    "..nnnn..."
  ];

  function scene(f) {
    const ph = f * Math.PI / 24;
    const flex = Math.sin(ph) > 0.45 ? -1 : 0;

    // 筒（藍染め刺し子布＋革パイピング＋赤い紐）
    art(3, 12, CUFF, PAL);

    // 二段のケラ（手首飾り蛇腹）
    px(9, 11, "#82a8e3"); px(10, 12, "#4c72ba"); px(11, 13, "#2e4b8c");
    px(10, 10, "#d9a070"); px(11, 11, "#b5744a"); px(12, 12, "#8c5030");

    // 拳の小手頭
    art(11, 4 + flex, FIST, PAL);

    // 斜めに走る凛々しい艶ライン
    const sweep = Math.floor(((f % 36) / 36) * 20) + 2;
    for (let y = 5; y <= 17; y++) {
      for (let x = 4; x <= 19; x++) {
        const i = y * S + x;
        if (!g[i]) continue;
        if (Math.abs((x + 18 - y) - sweep) === 0) {
          const c = g[i];
          if (c === "#d9a070" || c === "#b5744a") dot(x, y, "#f2cca0");
          else if (c === "#4c72ba" || c === "#2e4b8c") dot(x, y, "#82a8e3");
        }
      }
    }

    if (f >= 18 && f <= 26) {
      const gx = 15, gy = 6 + flex;
      dot(gx, gy, "#ffffff");
      if (f >= 20 && f <= 24) {
        dot(gx - 1, gy, "#f2cca0");
        dot(gx + 1, gy, "#f2cca0");
        dot(gx, gy - 1, "#f2cca0");
        dot(gx, gy + 1, "#f2cca0");
      }
    }
    if (f >= 6 && f <= 11) {
      dot(7, 14, "#cfe2ff");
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
return kendo_bogu_kote_8bit;
},
function(){
const raw_ochre_pigment_lump_8bit = (() => {
  // 絵の具の原料となる黄土の顔料塊　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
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

  const PAL = {
    H: "#fff0a6",
    L: "#fccf56",
    Y: "#ebad31",
    y: "#d18521",
    b: "#a65b19",
    d: "#733912",
    k: "#4a230e"
  };

  // ごつごつした黄土顔料塊＋周囲に積もった細粉と欠片（x=3..20, y=5..19）
  const LUMP = [
    "......LLLL........",
    "....LLHHLLYy......",
    "...LHLLLLYyyb.....",
    "..HLYYYYYkyybd....",
    ".HYLYyYYykbbbdd...",
    ".LYybbYYkbbbddk...",
    ".YyyYyykbbddkdk...",
    ".yyYYYYkbbddddk...",
    ".ybYyykbbdddLLb...",
    ".byybbkbbddLLbyb..",
    "YLbykkbbddLYybyb..",
    "yYybkbbddYYyybybY.",
    ".YbybbbddYYybybYy.",
    "..yyyybbddyybbby..",
    "...bbdddkdddkdd..."
  ];

  function scene(f) {
    art(3, 5, LUMP, PAL);

    // 周囲にさらりと舞い上がる黄金色の粉粒（範囲 x=2..21, y=2..17）
    const specks = [
      { ox: 17, oy: 13, ph: 0 },
      { ox: 19, oy: 11, ph: 8 },
      { ox: 16, oy: 8, ph: 16 },
      { ox: 20, oy: 14, ph: 24 },
      { ox: 5, oy: 7, ph: 12 },
      { ox: 10, oy: 4, ph: 30 },
      { ox: 20, oy: 7, ph: 38 },
      { ox: 15, oy: 6, ph: 42 }
    ];
    for (let i = 0; i < specks.length; i++) {
      const sp = specks[i];
      const t = (f + sp.ph) % 48;
      if (t >= 30) continue;
      const p = t / 30;
      const x = Math.round(sp.ox + Math.sin(p * Math.PI * 2 + i) * 0.9);
      const y = Math.round(sp.oy - p * 3.5);
      if (y < 2 || y > 18) continue;
      const col = t < 10 ? "#ffeb99" : t < 21 ? "#f5bd3d" : "#b86b1d";
      dot(x, y, col);
    }

    // 鉱物面の雲母が小さくきらめく
    const tw = f % 24;
    if (tw >= 2 && tw <= 7) {
      dot(8, 7, "#fff0a6");
      if (tw >= 4 && tw <= 5) {
        dot(7, 7, "#f5bd3d");
        dot(9, 7, "#f5bd3d");
      }
    }
    const t2 = (f + 12) % 24;
    if (t2 >= 2 && t2 <= 6) {
      dot(14, 11, "#fccf56");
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
return raw_ochre_pigment_lump_8bit;
},
function(){
const sand_hourglass_scarab_8bit = (() => {
  // 背に砂時計を乗せた黄金の甲虫　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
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

  const PAL = {
    L: "#85c2ff",
    B: "#3d82de",
    b: "#1f51a6",
    n: "#122e6b",
    G: "#ffde5c",
    g: "#deab2c",
    d: "#ab7016",
    H: "#fff7b8",
    s: "#ffd147",
    S: "#d9971a",
    q: "#99cfe0",
    Q: "#d4f2fa",
    W: "#ffffff"
  };

  // 背中の極小砂時計（中央のくびれとガラス球・落ちる砂を鮮明に）
  const GLASS = [
    "...L...",
    "HGGGGGg",
    ".QsSsG.",
    ".qSSSq.",
    "..qsq..",
    ".qQsSq.",
    ".qsSSq.",
    "gGGGGGd",
    ".ddddd."
  ];

  const BEETLE = [
    "..............HG",
    "..LLLBBLBBg..BG.",
    ".LBBBBgBBBgBBGb.",
    "GGGGGGgGGGGgBSg.",
    "BbbbbgbbbbgBbbg.",
    ".nnbnnnbnnnbn..."
  ];

  function scene(f) {
    const ph = f * Math.PI / 6;
    const step = Math.sin(ph) > 0 ? 1 : -1;
    const bob = Math.sin(ph) > 0.5 ? 1 : 0;

    // 奥の脚
    const b1 = step < 0 ? 0 : 1;
    const b2 = step > 0 ? 0 : 1;
    px(6 + b1, 18, "#ab7016");
    px(10 + b2, 18, "#ab7016");
    px(15 + b1, 18, "#ab7016");

    // 背中の砂時計
    art(8, 3 + bob, GLASS, PAL);

    // さらさら落ち続ける黄金の砂粒
    const fall = Math.floor(f / 2) % 3;
    dot(11, 6 + bob + fall, fall === 0 ? "#ffffff" : "#ffd147");
    dot(11, 7 + bob + (fall === 2 ? 0 : 1), "#fff29e");
    dot(9, 5 + bob, "#ffffff");
    dot(11, 3 + bob, "#ffffff");

    // 青い甲殻の胴体＋頭部＋黄金の角
    art(4, 11 + bob, BEETLE, PAL);
    dot(17, 14 + bob, "#ffffff");
    const sh = Math.floor(((f * 1.0) % 24) / 24 * 12) + 5;
    if (sh >= 5 && sh <= 14) {
      dot(sh, 12 + bob, "#dcf0ff");
    }

    // 手前の6本脚
    const f1 = step > 0 ? 1 : 0;
    const f2 = step < 0 ? 1 : 0;
    px(6 - f1, 17 + bob, "#ffde5c"); px(5 - f1, 18, "#deab2c"); px(5 - f1, 19, "#ab7016");
    px(11 + f2, 17 + bob, "#ffde5c"); px(11 + f2, 18, "#deab2c"); px(12 + f2, 19, "#ab7016");
    px(16 - f1, 17 + bob, "#ffde5c"); px(16 - f1, 18, "#deab2c"); px(17 - f1, 19, "#ab7016");

    const sp = f % 16;
    if (sp < 9) {
      dot(6, 7 + (sp < 4 ? 0 : 1), "#ffd147");
      dot(16, 6 + (sp < 5 ? 0 : 1), "#fff7b8");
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
return sand_hourglass_scarab_8bit;
},
function(){
const bimetallic_bell_circuit_8bit = (() => {
  // 鳴り続ける電鈴の振動回路　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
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

  const PAL = {
    W: "#ffffff",
    L: "#d4e4f2",
    S: "#9fb3c9",
    s: "#697c94",
    d: "#3b4859",
    G: "#ffe170",
    g: "#e8b435",
    b: "#b8791d",
    C: "#ffb096",
    R: "#f56756",
    r: "#d13438",
    k: "#991d2b",
    q: "#590f1d",
    w: "#e09e69",
    t: "#c47949",
    m: "#995432",
    M: "#6b3721"
  };

  const BELL = [
    "..WLL..",
    ".WLLSS.",
    "WLLggSs",
    "LLSgbsS",
    "LSSssSs",
    ".SSsss.",
    "..sss.."
  ];

  // 2本の電磁石コイルがはっきり分かれるよう中央に暗い溝を配置
  const COIL = [
    "LLs.LLs",
    "RkrqRkr",
    "rkrqrkr",
    "RkrqRkr",
    "rkrqrkr",
    "RkrqRkr",
    "rkrqrkr",
    "SSssSSs"
  ];

  const BASE = [
    "wwwwttttttttttmmmm",
    "tttmmmmmmmmmmmmmMM",
    "mMMMMMMMMMMMMMMMMM"
  ];

  function scene(f) {
    const sub = f % 6;
    const hit = sub === 0 || sub === 1;
    const bellDx = hit ? -1 : 0;
    const hamX = hit ? 11 : (sub === 3 || sub === 4 ? 12 : 12);
    const armX = hit ? 11 : (sub === 3 || sub === 4 ? 13 : 12);

    // 木の実験台ボードと真鍮端子
    art(3, 17, BASE, PAL);
    px(4, 16, "#ffe170"); px(4, 17, "#b8791d");
    px(19, 16, "#ffe170"); px(19, 17, "#b8791d");

    // 鐘の支柱
    for (let y = 12; y <= 16; y++) {
      px(7, y, "#d4e4f2");
      px(8, y, "#697c94");
    }

    // 銀色のドーム鐘
    art(4 + bellDx, 6, BELL, PAL);

    // 2本の赤い電磁石コイル
    art(14, 9, COIL, PAL);

    // 接点ポストと震える叩き棒＆ハンマー球
    px(12, 15, "#e8b435");
    px(12, 16, "#b8791d");
    for (let y = 10; y <= 14; y++) {
      const tx = Math.round(12 + (armX - 12) * (14 - y) / 4);
      px(tx, y, "#d4e4f2");
    }
    px(hamX, 8, "#ffe170"); px(hamX + 1, 8, "#e8b435");
    px(hamX, 9, "#e8b435"); px(hamX + 1, 9, "#b8791d");

    if (sub === 2 || sub === 3) {
      dot(13, 14, "#ffffff");
      dot(14, 13, "#3b9cf5");
    }

    if (hit) {
      dot(10, 8, "#ffffff");
      dot(10, 7, "#ffe170");
      dot(11, 7, "#fff7bd");
    }

    // 左上にくっきり広がる青い音波
    const p1 = (f % 16) / 16;
    const col1 = p1 < 0.45 ? "#3b9cf5" : "#195ca8";
    const r = p1 < 0.5 ? 0 : 1;
    dot(4 - r, 4 - r, col1);
    dot(3 - r, 5 - r, col1);
    dot(2, 6 + (r ? 0 : 1), "#3b9cf5");
    if (p1 >= 0.2 && p1 <= 0.8) {
      dot(5, 3, "#3b9cf5");
      dot(2, 4, "#195ca8");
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
return bimetallic_bell_circuit_8bit;
},
function(){
const frog_vocal_sac_8bit = (() => {
  // ぷくっと膨れるカエルの鳴嚢　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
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

  const PAL = {
    L: "#c5f76e",
    G: "#8cd93b",
    g: "#54ad29",
    d: "#2b7826",
    k: "#184a21",
    Y: "#fff5a8",
    E: "#ffd538",
    W: "#ffffff",
    S: "#faf5a8",
    s: "#ebdf73",
    t: "#c7b24c",
    u: "#947e2c"
  };

  const FROG = [
    "........LGGg.",
    ".......gWEYg.",
    ".....LLGGkkg.",
    "...LLGGGGGggG",
    "..GGgGGdGGGGk",
    ".GGdGGGGgggg.",
    ".GGgGGGGSSg..",
    "LGGGgggGgSS..",
    "GGggGGdggSS..",
    "gGggdggdggg..",
    ".dggd..gdg...",
    "gggd...ggg...",
    "dddk...ggGk.."
  ];

  const SAC_SM = [
    ".SS.",
    "Ssst",
    ".tt."
  ];
  const SAC_MD = [
    ".SSS.",
    "SSssS",
    "sssst",
    ".ttt."
  ];
  const SAC_LG = [
    ".SWSS.",
    "SWSSss",
    "SSSSst",
    "sssstu",
    ".sttt.",
    "..tu.."
  ];

  function scene(f) {
    const t = f % 24;
    let stage = 0;
    if (t >= 3 && t < 6) stage = 1;
    else if (t >= 6 && t < 15) stage = 2;
    else if (t >= 15 && t < 19) stage = 1;
    const rise = stage === 2 ? -1 : 0;

    art(3, 6 + rise, FROG, PAL);
    // カエルの黄金の瞳とくっきり横長瞳孔
    dot(11, 7 + rise, "#ffffff");
    dot(12, 7 + rise, "#ffd538");
    dot(12, 8 + rise, "#251728");
    dot(13, 8 + rise, "#251728");
    dot(14, 10 + rise, "#184a21");

    // 顎の下からぷくっと膨れる淡黄色の鳴嚢
    if (stage === 0) {
      art(12, 12, SAC_SM, PAL);
    } else if (stage === 1) {
      art(12, 11, SAC_MD, PAL);
    } else {
      art(12, 11, SAC_LG, PAL);
      dot(14, 12, "#fffee0");
      dot(13, 12, "#ffffff");
    }

    // 明るい背景でも見やすいティール〜エメラルドの音波アーク
    if (t >= 5 && t <= 18) {
      const p = (t - 5) / 13;
      const col = p < 0.45 ? "#2ea8a0" : "#1f7a7c";
      const dx = p < 0.5 ? 0 : 1;
      dot(19 + dx, 11, col);
      dot(20 + dx, 13, col);
      dot(19 + dx, 15, col);
      if (p < 0.55) {
        dot(19, 13, "#69e0c8");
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
return frog_vocal_sac_8bit;
},
function(){
const feather_cape_pauldron_8bit = (() => {
  // 白い羽根が重なる翼の肩鎧　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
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

  const PAL = {
    W: "#ffffff",
    F: "#f0f6fc",
    f: "#d4e2f0",
    q: "#a8bbd1",
    p: "#7a8ea8",
    L: "#c4d4e8",
    S: "#8ca2bf",
    s: "#556885",
    d: "#303b52",
    G: "#ffe478",
    g: "#e6b440",
    b: "#b0761c",
    B: "#69bdff",
    u: "#2673cf",
    n: "#103978",
    r: "#663935"
  };

  // 重なりを滑らかな青灰影でつないだ白い羽根
  const WING_BASE = [
    ".........WWW",
    "......WWWFFq",
    "....WFFffqWW",
    "..FFffqqWFFq",
    ".ffqqWFFffpp",
    ".qqWFFffqqWp",
    ".FFffqqWFfq.",
    ".ffqqWFFfp..",
    "..qqffqpp..."
  ];

  const PLATE = [
    "...GGG...",
    "..WLLSG..",
    ".WLLSSgG.",
    "WLLSSgbG.",
    "LLSSsgunb",
    "LSSssgGB.",
    "GGGGGGg..",
    "LLSSss...",
    "SssGds...",
    ".rr.bG..."
  ];

  function scene(f) {
    const ph = f * Math.PI / 24;

    WING_BASE.forEach((row, j) => {
      const wave = Math.sin(ph - j * 0.55) > 0.55 ? -1 : (Math.sin(ph - j * 0.55) < -0.55 ? 1 : 0);
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === ".") continue;
        const dy = i >= 8 ? wave : 0;
        px(9 + i, 4 + j + dy, PAL[ch]);
      }
    });

    art(3, 8, PLATE, PAL);

    dot(9, 12, "#e8f8ff");
    dot(4, 14, "#ffe478");
    dot(7, 14, "#ffe478");

    const gx = Math.floor(((f % 36) / 36) * 10) + 3;
    for (let y = 9; y <= 15; y++) {
      if (gx >= 3 && gx <= 9 && g[y * S + gx] && g[y * S + gx] === "#8ca2bf") {
        dot(gx, y, "#ffffff");
      }
    }

    const t = f % 24;
    if (t >= 2 && t <= 7) {
      dot(9, 12, "#ffffff");
      if (t >= 4 && t <= 5) {
        dot(8, 12, "#69bdff");
        dot(10, 12, "#69bdff");
        dot(9, 11, "#69bdff");
        dot(9, 13, "#69bdff");
      }
    }
    if (f >= 24 && f <= 30) {
      dot(20, 4, "#ffffff");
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
return feather_cape_pauldron_8bit;
},
function(){
const clipboard_diff_check_ui_8bit = (() => {
  // 内容一致を確認する二重書類UI　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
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

  function scene(f) {
    const t = (f + 16) % 48;
    const scanY = t < 36 ? 3 + Math.round((t / 35) * 16) : -99;
    const doneGlow = t >= 32 && t <= 46;

    // 奥の書類シート
    rect(4, 3, 11, 14, "#d6e2f0");
    rect(4, 3, 11, 1, "#ffffff");
    rect(4, 3, 1, 14, "#ffffff");
    rect(14, 3, 1, 14, "#b3c2d9");
    rect(4, 16, 11, 1, "#b3c2d9");
    rect(6, 5, 6, 1, "#3866a8");
    for (let i = 0; i < 4; i++) {
      const ly = 8 + i * 2;
      const hit = scanY >= 3 && Math.abs(ly - scanY) <= 1;
      rect(6, ly, i === 3 ? 4 : 6, 1, hit ? "#1888f0" : "#8a9cb8");
    }

    // 手前の書類シート（右上折り返し）
    for (let y = 6; y <= 19; y++) {
      for (let x = 8; x <= 19; x++) {
        if (x === 19 && y === 6) continue;
        if (x >= 18 && y === 6) continue;
        if (x === 19 && y === 7) continue;
        let col = "#ffffff";
        if (x === 19 || y === 19) col = "#d6e2f0";
        else if (y === 18) col = "#eef4fa";
        if (scanY >= 6 && y === scanY - 1) col = "#a6dcff";
        px(x, y, col);
      }
    }
    px(17, 6, "#d6e2f0");
    px(17, 7, "#b3c2d9");
    px(18, 7, "#d6e2f0");
    px(18, 8, "#b3c2d9");
    px(19, 8, "#d6e2f0");

    rect(10, 8, 6, 1, "#5b92db");
    rect(13, 8, 3, 1, "#3866a8");

    const widths = [7, 6, 7, 5, 6];
    for (let i = 0; i < widths.length; i++) {
      const ly = 10 + i * 2;
      const passed = scanY >= ly;
      const near = scanY >= 6 && Math.abs(ly - scanY) <= 1;
      const col = near ? "#1888f0" : (passed ? "#18a34a" : "#7e94b5");
      rect(10, ly, widths[i], 1, col);
    }

    // 白い書類の上でも鮮明に見える青い走査線ビーム
    if (scanY >= 3 && scanY <= 19) {
      const bx0 = scanY < 6 ? 3 : (scanY > 16 ? 7 : 3);
      const bx1 = scanY < 6 ? 15 : 20;
      for (let x = bx0; x <= bx1; x++) {
        dot(x, scanY, "#1888f0");
      }
      dot(bx0, scanY, "#0f4da8");
      dot(bx1, scanY, "#0f4da8");
    }

    // 右下の緑の完了点バッジ（やや大きめ5x5でチェックマーク鮮明）
    const bg = doneGlow ? "#4be070" : "#18a34a";
    const dk = doneGlow ? "#18a34a" : "#0d592d";
    const badge = [
      ".GGG.",
      "GGBBG",
      "GBBGd",
      "GBBdd",
      ".ddd."
    ];
    for (let j = 0; j < 5; j++) {
      for (let i = 0; i < 5; i++) {
        const ch = badge[j][i];
        if (ch === ".") continue;
        px(16 + i, 15 + j, ch === "G" ? "#4be070" : (ch === "B" ? bg : dk));
      }
    }
    dot(17, 17, "#ffffff");
    dot(18, 18, "#ffffff");
    dot(19, 17, "#ffffff");
    dot(20, 16, "#c2ffd0");

    if (t >= 35 && t <= 43) {
      dot(20, 14, "#ffffff");
      if (t >= 37 && t <= 41) {
        dot(19, 14, "#4be070");
        dot(21, 14, "#4be070");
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
return clipboard_diff_check_ui_8bit;
},
function(){
const dialogue_skip_fast_ui_8bit = (() => {
  // 会話を早送りする二重羽根矢印UI　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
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

  // くっきり2px幅の白い羽根矢印（高さ7px）＋内側の濃い橙茶の縁取り影
  function drawChevron(x0, y0, minX, maxX) {
    const shape = [
      "WW...",
      ".WW..",
      "..WW.",
      "...WW",
      "..ww.",
      ".ww..",
      "bb..."
    ];
    for (let j = 0; j < shape.length; j++) {
      for (let i = 0; i < shape[j].length; i++) {
        if (shape[j][i] === ".") continue;
        const ax = x0 + i - 1, ay = y0 + j;
        if (ax >= minX && ax <= maxX) {
          dot(ax, ay + 1 <= y0 + 7 ? ay : ay, "#82260c");
        }
      }
    }
    for (let j = 0; j < shape.length; j++) {
      for (let i = 0; i < shape[j].length; i++) {
        const ch = shape[j][i];
        if (ch === ".") continue;
        const ax = x0 + i, ay = y0 + j;
        if (ax < minX || ax > maxX) continue;
        const col = ch === "W" ? "#ffffff" : (ch === "w" ? "#e1eefc" : "#bfd4eb");
        dot(ax, ay, col);
      }
    }
  }

  function scene(f) {
    const t = f % 24;
    let slide = 0, streak = false, nudge = 0;
    if (t < 6) {
      slide = t >= 2 ? (t >= 4 ? 2 : 1) : 0;
      streak = t >= 2;
      nudge = t >= 2 && t <= 4 ? 1 : 0;
    } else if (t < 11) {
      slide = t < 9 ? 1 : 0;
    } else if (t < 17) {
      slide = t >= 12 ? (t >= 14 ? 2 : 1) : 0;
      streak = t >= 12;
      nudge = t >= 13 && t <= 15 ? 1 : 0;
    } else {
      slide = t < 20 ? 1 : 0;
    }

    const bx = 3 + nudge, by = 5, bw = 17, bh = 14;

    // 鮮やかな橙色の丸角ボタン
    for (let j = 0; j < bh; j++) {
      for (let i = 0; i < bw; i++) {
        if ((i === 0 || i === bw - 1) && (j === 0 || j === bh - 1)) continue;
        if ((i === 0 || i === bw - 1) && (j === 1 || j === bh - 2)) continue;
        if ((i === 1 || i === bw - 2) && (j === 0 || j === bh - 1)) continue;
        let col = "#eb6817";
        if (j === 0) col = "#ffc454";
        else if (j <= 2) col = "#ff962b";
        else if (j <= 6) col = "#ff962b";
        else if (j <= 9) col = "#eb6817";
        else if (j <= 11) col = "#bd3e11";
        else col = "#7a200e";
        // なめらかな上縁ハイライト光沢
        if (j === 1 && i >= 4 && i <= bw - 5) col = "#ffeba6";
        if (j === 1 && i >= 6 && i <= bw - 7) col = "#ffffff";
        px(bx + i, by + j, col);
      }
    }

    if (streak) {
      dot(bx + 2, by + 4, "#ffe29e");
      dot(bx + 3, by + 4, "#ffe29e");
      dot(bx + 2, by + 8, "#ffe29e");
      dot(bx + 3, by + 8, "#ffe29e");
    }

    // 太く読みやすい白い二重羽根矢印
    drawChevron(bx + 3 + Math.min(2, slide), by + 3, bx + 2, bx + bw - 3);
    drawChevron(bx + 8 + Math.min(2, slide), by + 3, bx + 2, bx + bw - 3);

    if (t >= 13 && t <= 16) {
      dot(bx + bw - 3, by + 2, "#ffffff");
      dot(bx + bw - 4, by + 2, "#ffeba6");
      dot(bx + bw - 2, by + 2, "#ffeba6");
      dot(bx + bw - 3, by + 1, "#ffeba6");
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
return dialogue_skip_fast_ui_8bit;
}
]);
