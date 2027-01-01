window.pixelBatch("8951-8bit",[
function(){
const nat_red_tulip_8bit = (() => {
  const S = 24, N = 48;
  const K = "#211421";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    w: "#ffe0d4", h: "#ff7875", r: "#e82c38", d: "#9c142a",
    l: "#87e858", g: "#34ad42", G: "#1c6e32"
  };
  let g = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 21 && y <= 21) g[y * S + x] = c;
  }
  function map(x, y, rows) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) {
        const ch = r[i];
        if (ch !== ".") px(x + i, y + j, P[ch]);
      }
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) {
          out[i] = K;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const cup = [
    "h..rr..r",
    "hr.rr.rd",
    "hwhrrrrd",
    "hhrrrrdd",
    "hrrrrrdd",
    "hrrrrrdd",
    ".rrrrdd.",
    "..rrdd.."
  ];
  const leaves = [
    "ll........ll",
    "lgl......lgl",
    "lggl.GG.lggl",
    ".lgg.gg.ggG.",
    ".ggg.gg.ggG.",
    "..ggGggGgg..",
    "...ggggGG...",
    "....gGGG...."
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    const sway = Math.round(Math.sin(f * Math.PI * 2 / N) * 0.9);
    const topLeaf = Math.round(Math.sin(f * Math.PI * 2 / N) * 0.55);
    const breath = (f >= 12 && f < 24) ? 1 : 0;

    // 根元の二枚の葉
    map(6, 13, leaves);
    if (topLeaf !== 0) {
      px(6 + topLeaf, 12, P.l);
      px(17 + topLeaf, 12, P.l);
    }

    // 茎
    for (let y = 10; y <= 14; y++) {
      const sx = 11 + (y < 12 ? sway : 0);
      px(sx, y, P.g);
      px(sx + 1, y, P.G);
    }

    // ふっくらした赤いチューリップ
    map(8 + sway, 3 + breath, cup);

    // 花びらの艶ハイライトがゆっくり移動
    const gl = Math.floor(f / 6) % 8;
    const gPos = [[9, 5], [9, 6], [10, 5], [10, 4], [11, 5], [12, 4], [11, 6], [10, 6]];
    px(gPos[gl][0] + sway, gPos[gl][1] + breath, P.w);

    flush();
    return canvas;
  };
})();
return nat_red_tulip_8bit;
},
function(){
const nat_yellow_sunflower_8bit = (() => {
  const S = 24, N = 48;
  const K = "#24171a";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    w: "#fff8b8", y: "#ffea3d", Y: "#ffba1f", o: "#e07b16",
    b: "#8c5428", B: "#592e16", d: "#381a0e",
    l: "#8ce854", g: "#3db342", G: "#1e7532"
  };
  let g = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 21 && y <= 21) g[y * S + x] = c;
  }
  function map(x, y, rows) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) {
        const ch = r[i];
        if (ch !== ".") px(x + i, y + j, P[ch]);
      }
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) {
          out[i] = K;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  // 太陽のように丸く広がる黄金の花びらと濃い茶色の種芯
  const head = [
    "...yy.yy.yy...",
    "..yYyYYYYyYy..",
    ".yYooBBBBooYy.",
    "yyYoBbdBbBYoyy",
    "yYoBBdBbdBBoYY",
    "yYoBbBdBbbBoYY",
    "yyYoBbdBbbYoyy",
    ".yYooBBBBooYy.",
    "..yYyooooYYy..",
    "...yy.YY.yy..."
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    const sway = Math.round(Math.sin(f * Math.PI * 2 / N) * 0.85);

    // 茎
    for (let y = 13; y <= 20; y++) {
      const sx = 11 + (y < 16 ? Math.round(sway * 0.5) : 0);
      px(sx, y, P.g);
      px(sx + 1, y, P.G);
    }

    // 元気な二枚の葉
    px(8, 15, P.l); px(9, 15, P.l); px(9, 16, P.g); px(10, 16, P.g); px(10, 17, P.G);
    px(15, 16, P.l); px(14, 16, P.g); px(13, 17, P.g); px(14, 17, P.G); px(13, 18, P.G);

    // 大輪の花
    map(5 + sway, 3, head);

    // 花びらを巡る太陽の光
    const pts = [[8, 3], [11, 3], [15, 4], [18, 6], [17, 9], [14, 11], [9, 11], [6, 7]];
    const idx = Math.floor(f / 6) % pts.length;
    px(pts[idx][0] + sway, pts[idx][1], P.w);

    flush();
    return canvas;
  };
})();
return nat_yellow_sunflower_8bit;
},
function(){
const nat_white_daisy_8bit = (() => {
  const S = 24, N = 48;
  const K = "#1f2438";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    w: "#ffffff", W: "#dce8f5", c: "#b2c8e0",
    y: "#ffe333", Y: "#f5a614", h: "#fff9b0",
    l: "#8ce864", g: "#42b846", G: "#207834"
  };
  let g = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 21 && y <= 21) g[y * S + x] = c;
  }
  function map(x, y, rows) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) {
        const ch = r[i];
        if (ch !== ".") px(x + i, y + j, P[ch]);
      }
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) {
          out[i] = K;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  // 対称で可憐な白い花びらと真ん中の黄色い花芯
  const daisy = [
    "...ww.ww.ww...",
    "..wWw.ww.wWw..",
    ".wwWWcWWcWWww.",
    "wWwwWhyyWwwWw.",
    "wWWcWyyyYWcWWw",
    "wWwwWyYYWwwWw.",
    ".wwWWcWWcWWww.",
    "..wWw.WW.wWw..",
    "...ww.cc.ww..."
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    const sway = Math.round(Math.sin(f * Math.PI * 2 / N) * 0.9);

    // 細い緑の茎
    for (let y = 12; y <= 20; y++) {
      const sx = 11 + (y < 16 ? Math.round(sway * 0.5) : 0);
      px(sx, y, P.g);
    }
    px(12, 18, P.G); px(12, 19, P.G); px(12, 20, P.G);

    // 小さな二枚の葉
    px(8, 16, P.l); px(9, 16, P.l); px(10, 17, P.g); px(9, 17, P.G);
    px(14, 15, P.l); px(13, 15, P.l); px(12, 16, P.g); px(13, 16, P.G);

    // 白いマーガレットの花
    map(5 + sway, 3, daisy);

    // 巡る柔らかなハイライト
    const pts = [[10, 6], [11, 6], [12, 6], [9, 4], [14, 4], [16, 7], [13, 10], [8, 9]];
    const idx = Math.floor(f / 6) % pts.length;
    px(pts[idx][0] + sway, pts[idx][1], idx < 3 ? P.w : P.h);

    flush();
    return canvas;
  };
})();
return nat_white_daisy_8bit;
},
function(){
const nat_four_leaf_clover_8bit = (() => {
  const S = 24, N = 48;
  const K = "#15241b";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    h: "#d9ff99", l: "#8ef054", g: "#42c442", d: "#1f8533",
    s: "#329c3a", y: "#fff580", Y: "#ffca28"
  };
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 21 && y <= 21) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= 22 && y <= 22) post.push([x, y, c]);
  }
  function map(x, y, rows) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) {
        const ch = r[i];
        if (ch !== ".") px(x + i, y + j, P[ch]);
      }
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) {
          out[i] = K;
        }
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const clover = [
    ".ll.ll...ll.ll.",
    "lhlllgl.llgglgd",
    "llggggg.ggggggd",
    ".gglggg.ggglgd.",
    "..dggghhgggd...",
    "...gggggggg....",
    "..lgggggggggd..",
    ".lggglg.ggglgd.",
    "lgglggd.ggggggd",
    "gggggdd.ggdggdd",
    ".gddd.....dddd."
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    const sx = Math.round(Math.sin(f * Math.PI * 2 / N) * 0.75);
    const sy = Math.round(Math.cos(f * Math.PI * 2 / 24) * 0.45);

    // 曲線を描く茎
    px(11 + sx, 13 + sy, P.g);
    px(12 + sx, 14 + sy, P.g);
    px(12, 15, P.s);
    px(13, 16, P.s);
    px(14, 17, P.d);
    px(15, 18, P.d);
    px(16, 19, P.d);

    // 四枚のハート葉
    map(4 + sx, 3 + sy, clover);

    // 幸運のきらめき
    const tw = f % 24;
    if (tw >= 2 && tw <= 7) {
      px(6 + sx, 4 + sy, P.h);
      if (tw >= 4 && tw <= 5) {
        dot(3 + sx, 2 + sy, P.Y);
        dot(4 + sx, 2 + sy, P.y);
      }
    }
    if (tw >= 14 && tw <= 19) {
      px(16 + sx, 4 + sy, P.h);
      if (tw >= 16 && tw <= 17) {
        dot(18 + sx, 13 + sy, P.Y);
        dot(19 + sx, 13 + sy, P.y);
      }
    }

    flush();
    return canvas;
  };
})();
return nat_four_leaf_clover_8bit;
},
function(){
const nat_red_mushroom_8bit = (() => {
  const S = 24, N = 48;
  const K = "#26131f";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    w: "#fffaf5", W: "#dfd3cb",
    h: "#ff756b", r: "#e82c32", d: "#9e162c",
    c: "#fff2dc", C: "#dec4a6", s: "#b5967a",
    m: "#6fd452", M: "#2f8c3d", y: "#ffe970"
  };
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 21 && y <= 21) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= 22 && y <= 22) post.push([x, y, c]);
  }
  function map(x, y, rows) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) {
        const ch = r[i];
        if (ch !== ".") px(x + i, y + j, P[ch]);
      }
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) {
          out[i] = K;
        }
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  // 丸みのある白い水玉模様の赤い傘
  const capNormal = [
    "....hhrrrrrr....",
    "..hhrrrrwwrrdd..",
    ".hrrwwrrwwrrrdd.",
    "hrrrwwrrrrrrrWdd",
    "hrrrrrrrrrrwwrdd",
    "rrwwrrrrrrrWWddd",
    "rrWWrrddrrrrrrdd",
    ".dddddssddddddd."
  ];
  const capSquash = [
    "...hhrrrrwwrrdd...",
    ".hrrwwrrrwwrrrrdd.",
    "hrrrwwrrrrrrrrwWdd",
    "hrrrrrrrrrrwwrrWdd",
    "rrwwrrddrrrWWrrrdd",
    ".ddddssddddddddd.."
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    const ph = f % 24;
    const squash = (ph >= 4 && ph <= 8);
    const hop = (ph >= 11 && ph <= 15) ? -1 : 0;

    // クリーム色の軸と苔
    for (let y = 12 + hop; y <= 18; y++) {
      const sh = y <= 13 + hop;
      px(9, y, sh ? P.s : P.c);
      px(10, y, sh ? P.s : P.c);
      px(11, y, sh ? P.s : P.c);
      px(12, y, sh ? P.s : P.C);
      px(13, y, sh ? P.s : P.C);
      px(14, y, sh ? P.s : P.s);
    }
    for (let x = 7; x <= 16; x++) px(x, 19, x < 12 ? P.m : P.M);

    // 弾む赤い水玉の傘
    if (squash) map(3, 7, capSquash);
    else map(4, 5 + hop, capNormal);

    // 周囲に昇る小さな胞子
    const sp1 = f % 16;
    if (sp1 < 10) dot(3, 11 - Math.floor(sp1 / 2), P.y);
    const sp2 = (f + 8) % 16;
    if (sp2 < 10) dot(20, 12 - Math.floor(sp2 / 2), P.h);

    flush();
    return canvas;
  };
})();
return nat_red_mushroom_8bit;
},
function(){
const nat_crystal_cluster_8bit = (() => {
  const S = 24, N = 48;
  const K = "#151b33";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    w: "#ffffff", c: "#aef5ff", b: "#3eb8ff", B: "#1864c4", d: "#11418c",
    r: "#687391", R: "#444e6b", D: "#2b324a"
  };
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 21 && y <= 21) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= 22 && y <= 22) post.push([x, y, c]);
  }
  function map(x, y, rows) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) {
        const ch = r[i];
        if (ch !== ".") px(x + i, y + j, P[ch]);
      }
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) {
          out[i] = K;
        }
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const crystals = [
    "........w.......",
    ".......wcb......",
    "......wcbbB.....",
    "......wcbbB.....",
    "..w...wcbbB...c.",
    ".wcb..wcbbB..cbB",
    ".cbbB.wcbbB.cbBd",
    "..cbB.wcbBB.cbB.",
    "..cbbBwcbbBcbBd.",
    "w..cbBwcbBBcbB..",
    "cb.cbbBwcbBcBdc.",
    "cbB.cbBwcBBcBcbB",
    ".cbBcbBcbBcbBcBd",
    "..rrRRrRRRRRRRr.",
    ".rRRRRRRRRRRDRRD",
    ".DRRRRRDRRDDDDDD",
    "..DDDDDDDDDDDDD."
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];

    map(4, 3, crystals);

    // 結晶の角が順番にきらめく
    const step = Math.floor(f / 4) % 12;
    if (step >= 0 && step <= 3) {
      const y = 13 - step;
      px(6, y, P.w);
      px(7, y + 1, P.c);
    } else if (step >= 4 && step <= 7) {
      const y = 12 - (step - 4) * 2;
      px(11, Math.max(4, y), P.w);
      px(12, Math.max(5, y + 1), P.w);
    } else {
      const y = 13 - (step - 8);
      px(16, y, P.w);
      px(17, y, P.c);
    }

    // 頂点の瞬き
    const tw = f % 24;
    if (tw >= 4 && tw <= 7) {
      px(12, 3, P.w);
      dot(12, 2, P.c);
    }
    if (tw >= 16 && tw <= 19) {
      px(6, 7, P.w);
      dot(5, 6, P.c);
    }

    flush();
    return canvas;
  };
})();
return nat_crystal_cluster_8bit;
},
function(){
const terr_grass_island_8bit = (() => {
  const S = 24, N = 48;
  const K = "#1e1724";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    h: "#9cf261", g: "#48c242", G: "#207d34",
    w: "#ffffff", y: "#ffe04d",
    r: "#c4844a", R: "#8a502c", d: "#59301e", D: "#3b1d15"
  };
  let g = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 21 && y <= 21) g[y * S + x] = c;
  }
  function map(x, y, rows) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) {
        const ch = r[i];
        if (ch !== ".") px(x + i, y + j, P[ch]);
      }
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) {
          out[i] = K;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const island = [
    "...hhhhwghhhhg...",
    ".hhghhyghghhwhhh.",
    "hhggghhhggggggghg",
    "ggggggGgGggGGgggG",
    "GGrrGGrGGGrGGGrGG",
    "..rRRrRRRRRRdRd..",
    "...rRRRDRRRddD...",
    "...rrRdDRRRddD...",
    "....rRddDRRdD....",
    ".....RRd.ddD.....",
    "......Rd..D......",
    "......D.........."
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    const bob = Math.round(Math.sin(f * Math.PI * 2 / N) * 1.0);
    const p1 = Math.round(Math.sin(f * Math.PI * 2 / N + 1.4) * 1.0);
    const p2 = Math.round(Math.sin(f * Math.PI * 2 / N - 1.2) * 1.0);

    // 浮遊する草と尖った岩盤
    map(4, 5 + bob, island);

    // 周囲に漂う小さな岩欠片
    px(4, 15 + p1, P.r); px(5, 16 + p1, P.d);
    px(17, 15 + p2, P.R); px(18, 15 + p2, P.d);
    px(15, 18 - bob, P.R);

    flush();
    return canvas;
  };
})();
return terr_grass_island_8bit;
},
function(){
const terr_sandy_beach_8bit = (() => {
  const S = 24, N = 48;
  const K = "#1e1c2e";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    s: "#ffe89c", S: "#f5c258", w: "#d6993a", d: "#a66c27",
    f: "#ffffff", c: "#ccf7ff", b: "#38c4ff", B: "#1d7ede", D: "#144e99",
    p: "#ff99b8", P: "#fff0f5", r: "#f0483e"
  };
  let g = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 21 && y <= 21) g[y * S + x] = c;
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) {
          out[i] = K;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    const tide = Math.sin(f * Math.PI * 2 / N) * 1.45;

    // 丸く滑らかな砂浜と波打ち際
    for (let y = 4; y <= 17; y++) {
      for (let x = 4; x <= 19; x++) {
        const nx = (x - 11.5) / 7.8;
        const ny = (y - 10.6) / 6.3;
        if (nx * nx + ny * ny > 1.0) continue;

        const diag = (x - 11.5) * 0.72 + (y - 10.6) * 0.95;
        const wave = Math.sin((x - y) * 0.5 + f * Math.PI * 2 / 24) * 0.45;
        const shore = 0.7 + tide + wave;

        if (diag < shore - 1.2) {
          px(x, y, (x + y) % 5 === 0 ? P.S : P.s);
        } else if (diag < shore) {
          px(x, y, P.w);
        } else if (diag < shore + 1.25) {
          px(x, y, (Math.round(diag * 2) + x) % 2 === 0 ? P.f : P.c);
        } else if (diag < shore + 3.1) {
          px(x, y, P.b);
        } else {
          px(x, y, P.B);
        }
      }
    }

    // 手前の厚み（砂と海の断面）
    for (let x = 5; x <= 18; x++) {
      const nx = (x - 11.5) / 7.8;
      const maxY = Math.floor(10.6 + 6.3 * Math.sqrt(Math.max(0, 1 - nx * nx)));
      if (maxY >= 14) {
        const seaSide = x >= 11;
        px(x, maxY + 1, seaSide ? P.D : P.d);
        if (x >= 7 && x <= 16) px(x, maxY + 2, seaSide ? P.D : P.d);
      }
    }

    // 小さなピンクの巻貝と赤いヒトデ
    px(8, 8, P.P); px(9, 8, P.p); px(8, 9, P.p);
    px(12, 7, P.r); px(11, 8, P.r); px(13, 8, P.r);

    // 水面のきらめき
    const sp = Math.floor(f / 8) % 3;
    if (sp === 0) px(16, 13, P.f);
    if (sp === 1) px(14, 15, P.c);
    if (sp === 2) px(17, 11, P.f);

    flush();
    return canvas;
  };
})();
return terr_sandy_beach_8bit;
},
function(){
const terr_snowy_peak_8bit = (() => {
  const S = 24, N = 48;
  const K = "#191e36";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    w: "#ffffff", c: "#d9f0ff", s: "#9bc4eb",
    r: "#7c94bf", m: "#526a99", d: "#36466e", D: "#243052"
  };
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 21 && y <= 21) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= 22 && y <= 22) post.push([x, y, c]);
  }
  function map(x, y, rows) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) {
        const ch = r[i];
        if (ch !== ".") px(x + i, y + j, P[ch]);
      }
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) {
          out[i] = K;
        }
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const peak = [
    ".......wc.........",
    "......wwcs........",
    ".....wwwcss.......",
    ".....wwccss.......",
    "....wwcwccss......",
    "...wwccscwcsd.....",
    "...rwcmssmcdd.....",
    "..rrmmmdmmdmdd....",
    "..rmmmddmdmdddD...",
    ".rmrmmdmdmddDdD...",
    ".rrmmmdmdmdDddDD..",
    "rrmmrmddmmdDddDDD.",
    "rmmrmmddmdDddDDDD.",
    ".DddmmddmddddDDD.."
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];

    // 壮大な雪山ピーク
    map(3, 6, peak);

    // 風になびく滑らかな雪煙のリボン
    const ph = f * Math.PI * 2 / 24;
    for (let i = 0; i < 8; i++) {
      const wx = 12 + i;
      const wy = Math.round(5 - i * 0.15 + Math.sin(ph - i * 0.9) * 0.75);
      if (i < 5) {
        dot(wx, wy, i < 3 ? P.w : P.c);
        if (i < 4) dot(wx, wy + 1, P.s);
      } else {
        const show = ((i + Math.floor(f / 4)) % 3 !== 0);
        if (show) dot(wx, wy, P.s);
      }
    }

    flush();
    return canvas;
  };
})();
return terr_snowy_peak_8bit;
},
function(){
const terr_volcano_mini_8bit = (() => {
  const S = 24, N = 48;
  const K = "#1f151b";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    r: "#ff381f", o: "#ff8c1a", y: "#fff066",
    h: "#946858", m: "#6b4840", d: "#472f2c", D: "#2c1d20",
    s: "#dfe4f0", S: "#a4adc2", g: "#70788f"
  };
  let g = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 21 && y <= 21) g[y * S + x] = c;
  }
  function map(x, y, rows) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) {
        const ch = r[i];
        if (ch !== ".") px(x + i, y + j, P[ch]);
      }
    }
  }
  function puff(cx, cy, r) {
    if (r === 1) {
      px(cx, cy, P.s);
      px(cx - 1, cy, P.S);
      px(cx + 1, cy, P.g);
      px(cx, cy - 1, P.s);
      px(cx, cy + 1, P.g);
    } else if (r === 2) {
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 2; dx++) {
          if ((dx === -1 && dy === 1) || (dx === 2 && dy === -1)) continue;
          px(cx + dx, cy + dy, dy < 0 ? P.s : (dx >= 1 ? P.g : P.S));
        }
      }
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) {
          out[i] = K;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const cone = [
    "....hrooorh.....",
    "...hhryyoorh....",
    "...mmmoordddm...",
    "..mmmrorddmdd...",
    "..hmmmdrrddmdd..",
    "..mmmdmroddmDd..",
    ".hmmmmddrrddmDD.",
    ".mmmddmdrdddDDD.",
    "hmmddmddmdddDDDd",
    ".DDDddddmddDDDD."
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    const pulse = Math.sin(f * Math.PI * 2 / 16);

    // 火山の円錐シルエット
    map(4, 10, cone);

    // 脈打つ溶岩の火口と流れ落ちる筋
    if (pulse > 0.3) {
      px(10, 10, P.y); px(11, 10, P.y); px(12, 10, P.o);
      px(10, 11, P.o); px(11, 11, P.y); px(12, 11, P.y);
      px(11, 13, P.o); px(11, 15, P.y);
      px(12, 16, P.o);
    } else if (pulse < -0.3) {
      px(10, 10, P.r); px(11, 10, P.o); px(12, 10, P.r);
      px(11, 11, P.o); px(12, 11, P.r);
      px(11, 14, P.r);
    }

    // もくもく丸く湧き上がる噴煙
    const base = [0, 16, 32];
    for (let k = 0; k < base.length; k++) {
      const p = ((f + base[k]) % N) / N;
      const cx = Math.round(11 + Math.sin(p * Math.PI * 2) * 1.1 + p * 3.5);
      const cy = Math.round(8 - p * 4.5);
      puff(cx, cy, p > 0.35 && p < 0.88 ? 2 : 1);
    }

    flush();
    return canvas;
  };
})();
return terr_volcano_mini_8bit;
}
]);
