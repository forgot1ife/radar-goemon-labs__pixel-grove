window.pixelBatch("8871-8bit",[
function(){
const equip_leather_armor_8bit = (() => {
  // 革の胸当て　12fps・48コマ
  const S = 24, N = 48;
  const K = "#241614";
  const PAL = {
    L: "#d68f52", B: "#a86535", b: "#75411e", d: "#4a2715",
    I: "#515c6e", i: "#2d3540",
    G: "#ffdf6b", g: "#d99c26", H: "#fff8cf"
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

  const armorRows = [
    ".....iIIIIIIi.....",
    "..LLLiiiiiiiiLLL..",
    ".LBBBLBBBBBBBLBBL.",
    "LBBbBBLBBBBBLBbBBL",
    "BBb..LBdBBBLb..bBB",
    ".b...LBBdBBLb...b.",
    ".....LBBBdBLb.....",
    ".....BBBBdBBb.....",
    ".....LBBBBBBb.....",
    ".....bBBBBBBd.....",
    ".....ddGGGGdd.....",
    ".....ddgHHgdd.....",
    "....LBBBBBBBBb....",
    "....LBBbdBBdBb....",
    "...LBBb.dBB.bBb...",
    "...bbb..ddd..bb..."
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    grid = new Array(S * S).fill("");
    post = [];
    // ゆったり上下する呼吸リズム
    const ph = (f / N) * Math.PI * 2;
    const dy = Math.round(Math.sin(ph));
    const ox = 3, oy = 4 + dy;

    art(ox, oy, armorRows);

    // 真鍮の肩留めと胸の縫い目・帯
    px(ox + 5, oy + 2, PAL.G);
    px(ox + 12, oy + 2, PAL.G);
    px(ox + 6, oy + 5, PAL.L);
    px(ox + 11, oy + 5, PAL.b);

    // 腰ベルトと光る真鍮バックル
    for (let x = ox + 5; x <= ox + 12; x++) {
      px(x, oy + 10, PAL.d);
      px(x, oy + 11, PAL.d);
    }
    px(ox + 7, oy + 10, PAL.G); px(ox + 8, oy + 10, PAL.G); px(ox + 9, oy + 10, PAL.G); px(ox + 10, oy + 10, PAL.g);
    px(ox + 7, oy + 11, PAL.G); px(ox + 8, oy + 11, PAL.b); px(ox + 9, oy + 11, PAL.g); px(ox + 10, oy + 11, PAL.g);

    // バックルを横切る光沢と小さなきらめき
    const sw = (f % 24);
    if (sw < 6) {
      const bx = ox + 7 + Math.min(3, sw);
      px(bx, oy + 10, PAL.H);
    }
    if (f >= 16 && f < 24) {
      dot(ox + 8, oy + 9, PAL.H);
      if (f >= 18 && f < 22) dot(ox + 8, oy + 10, PAL.H);
    }
    if (f >= 36 && f < 42) dot(ox + 2, oy + 2, PAL.H);

    flush();
    return canvas;
  };
})();
return equip_leather_armor_8bit;
},
function(){
const equip_steel_helm_8bit = (() => {
  // 鉄の兜　12fps・48コマ
  const S = 24, N = 48;
  const K = "#171c2b";
  const PAL = {
    W: "#f5f9ff", L: "#d6e2f5", M: "#98a9c4", m: "#62718c", D: "#3d485e",
    I: "#1d2130",
    G: "#f2c44e", g: "#b87c1e", H: "#fff6bd"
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

  const helmRows = [
    ".......HG.......",
    ".......Gg.......",
    ".....LLLLMM.....",
    "...LLLWLLMMmm...",
    "..LLWLLMMmMMmm..",
    ".LLWLLMMmmMMMmm.",
    ".LLWLLMMmmMMMmm.",
    ".LLLLLMMmmMMMmm.",
    "LWWWWLLMMMMMMmmD",
    "LMMmmMMLMmmmMmDD",
    "LMMIImMLMmIImMDD",
    "LMmIImMLMmIImMDD",
    "LMmIImMLMmIImMDD",
    "LMMIImMLMmIImMDD",
    ".Dmm..mLMm..mmD.",
    "..DD..mLLm..DD.."
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    grid = new Array(S * S).fill("");
    post = [];
    const bob = f >= 24 ? -1 : 0;
    const ox = 4, oy = 4 + bob;

    art(ox, oy, helmRows);

    // 銀の縁飾りの小さな鋲
    px(ox + 2, oy + 8, PAL.W);
    px(ox + 13, oy + 8, PAL.L);
    px(ox + 5, oy + 8, PAL.W);
    px(ox + 10, oy + 8, PAL.W);

    // 滑らかに横切る白いハイライト帯
    const sweep = (f % 32) - 4;
    if (sweep >= 0 && sweep <= 14) {
      for (let j = 2; j <= 10; j++) {
        const sx = ox + sweep + Math.floor((j - 2) * 0.25);
        if (sx < ox + 1 || sx > ox + 14) continue;
        const cur = grid[(oy + j) * S + sx];
        if (cur === PAL.M || cur === PAL.L || cur === PAL.m || cur === PAL.W) {
          px(sx, oy + j, PAL.W);
          if (sx + 1 <= ox + 14) {
            const cur2 = grid[(oy + j) * S + sx + 1];
            if (cur2 === PAL.M || cur2 === PAL.m) px(sx + 1, oy + j, PAL.L);
          }
        }
      }
    }

    // 頭頂の金の飾りのきらめき
    if (f >= 18 && f < 26) {
      dot(ox + 7, oy, PAL.W);
      if (f >= 20 && f < 24) {
        dot(ox + 6, oy, PAL.H); dot(ox + 8, oy, PAL.H);
        dot(ox + 7, oy - 1, PAL.H);
      }
    }

    flush();
    return canvas;
  };
})();
return equip_steel_helm_8bit;
},
function(){
const equip_mage_hat_blue_8bit = (() => {
  // 青い魔法帽　12fps・48コマ
  const S = 24, N = 48;
  const K = "#15172e";
  const PAL = {
    L: "#82adff", C: "#4d7cf0", B: "#2b4cc4", b: "#1c328a", D: "#121f5e",
    G: "#ffd954", g: "#cf8e1b", H: "#fff8c4", W: "#ffffff"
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

  const baseRows = [
    ".......CCBB.......",
    "......LCBBbB......",
    ".....LCBBBBbD.....",
    ".....CBBBBBbb.....",
    "....gGGGHGGGgg....",
    "...gGGHHGHGGggg...",
    "..LCBBBBGHGBbBD...",
    ".LCCBBBBBBBBbbDD..",
    "LCCBBBDDDDDDbbBDD.",
    ".DCCCBBBBBBBBbDD..",
    "...DDDDDDDDDDD...."
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    grid = new Array(S * S).fill("");
    post = [];
    const ph = (f / N) * Math.PI * 2;
    const sway = Math.round(Math.sin(ph));
    const bob = Math.sin(ph) > 0.55 ? -1 : 0;
    const ox = 3, oy = 8 + bob;

    // 曲がったとんがり先端（ふわりと左右に揺れる）
    px(ox + 9 + sway, oy - 4, PAL.L);
    px(ox + 10 + sway, oy - 4, PAL.C);
    px(ox + 11 + sway, oy - 3, PAL.C);
    px(ox + 12 + sway, oy - 3, PAL.B);
    px(ox + 12 + sway, oy - 2, PAL.b);

    px(ox + 8 + Math.round(sway * 0.5), oy - 3, PAL.L);
    px(ox + 9 + Math.round(sway * 0.5), oy - 3, PAL.C);
    px(ox + 10 + Math.round(sway * 0.5), oy - 3, PAL.B);

    px(ox + 7, oy - 2, PAL.L);
    px(ox + 8, oy - 2, PAL.C);
    px(ox + 9, oy - 2, PAL.B);
    px(ox + 10, oy - 2, PAL.b);

    px(ox + 7, oy - 1, PAL.L);
    px(ox + 8, oy - 1, PAL.C);
    px(ox + 9, oy - 1, PAL.B);
    px(ox + 10, oy - 1, PAL.b);

    // 帽子本体と広いツバ・金の帯
    art(ox, oy, baseRows);

    // 中央の星バックルをくっきり描き直す
    px(ox + 8, oy + 3, PAL.H);
    px(ox + 7, oy + 4, PAL.G); px(ox + 8, oy + 4, PAL.W); px(ox + 9, oy + 4, PAL.G);
    px(ox + 8, oy + 5, PAL.H);
    px(ox + 7, oy + 5, PAL.g); px(ox + 9, oy + 5, PAL.g);

    // 星の帯と先端のきらめき・浮かぶ魔力の小星
    if (f >= 6 && f < 16) {
      px(ox + 8, oy + 4, PAL.W);
      if (f >= 9 && f < 13) dot(ox + 8, oy + 2, PAL.H);
    }
    if (f >= 28 && f < 38) {
      const sx = ox + 13 + sway, sy = oy - 4;
      dot(sx, sy, PAL.W);
      if (f >= 31 && f < 35) {
        dot(sx - 1, sy, PAL.H); dot(sx + 1, sy, PAL.H);
        dot(sx, sy - 1, PAL.H); dot(sx, sy + 1, PAL.H);
      }
    }
    const m1 = f % 24;
    if (m1 < 18) dot(ox + 3, oy + 4 - Math.floor(m1 / 3), m1 < 10 ? PAL.L : PAL.G);
    const m2 = (f + 12) % 24;
    if (m2 < 18) dot(ox + 15, oy + 4 - Math.floor(m2 / 3), m2 < 10 ? PAL.H : PAL.W);

    flush();
    return canvas;
  };
})();
return equip_mage_hat_blue_8bit;
},
function(){
const equip_travel_boots_8bit = (() => {
  // 旅人のブーツ　12fps・36コマ
  const S = 24, N = 36;
  const K = "#241614";
  const PAL = {
    L: "#e8af72", C: "#c78348", B: "#a35e2e", b: "#703c1b",
    S: "#472919", s: "#2e1a10",
    G: "#ffda5e", g: "#c78b1f", H: "#fff8cf"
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

  // 一目で冒険ブーツと分かるL字シルエット（折り返し履き口＋留め金＋丸いつま先＋丈夫な靴底）
  const bootRows = [
    "...LLLLLL.",
    "...LCCCCb.",
    "...bBBBBb.",
    "....BBBBb.",
    "....BBGgb.",
    "....BBgbb.",
    "..LBBBBbb.",
    ".LBBBBBbb.",
    "LBBBBBBbb.",
    "SSSSSSSss."
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    grid = new Array(S * S).fill("");
    post = [];
    // 片足ずつ軽やかに弾む歩み
    const ph = (f / N) * Math.PI * 2;
    const bounceL = Math.round(Math.max(0, Math.sin(ph)) * -2);
    const bounceR = Math.round(Math.max(0, Math.sin(ph + Math.PI)) * -2);

    // 奥の右ブーツ（少し右上）
    const rx = 11, ry = 6 + bounceR;
    art(rx, ry, bootRows);
    px(rx + 6, ry + 4, PAL.G); px(rx + 7, ry + 4, PAL.g);
    px(rx + 2, ry + 7, PAL.L);

    // 手前の左ブーツ（少し左下）
    const lx = 3, ly = 10 + bounceL;
    art(lx, ly, bootRows);
    px(lx + 6, ly + 4, PAL.G); px(lx + 7, ly + 4, PAL.g);
    px(lx + 2, ly + 7, PAL.L);

    // 留め金の輝きと足元の軽い弾み光粒
    const sL = f % 18;
    if (sL >= 4 && sL < 10) {
      px(lx + 6, ly + 4, PAL.H);
      dot(lx + 5, ly + 3, PAL.H);
    }
    const sR = (f + 9) % 18;
    if (sR >= 4 && sR < 10) {
      px(rx + 6, ry + 4, PAL.H);
      dot(rx + 5, ry + 3, PAL.H);
    }
    if (f >= 2 && f < 10) dot(lx + 9, 20, PAL.L);
    if (f >= 20 && f < 28) dot(rx + 9, 16, PAL.L);

    flush();
    return canvas;
  };
})();
return equip_travel_boots_8bit;
},
function(){
const equip_silver_ring_8bit = (() => {
  // 銀の指輪　12fps・48コマ
  const S = 24, N = 48;
  const K = "#192033";
  const PAL = {
    W: "#ffffff", L: "#e6effc", M: "#b5c4de", m: "#7a8aa8", D: "#4b5770",
    C: "#d6f8ff", B: "#5cd4ff", b: "#268ee6", d: "#154e9c",
    Y: "#fff7cc"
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
    dot(x, y, PAL.W);
    if (full) {
      dot(x - 1, y, c); dot(x + 1, y, c);
      dot(x, y - 1, c); dot(x, y + 1, c);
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

  const ringRows = [
    "......CBBb......",
    ".....CCBBbb.....",
    ".....CBBbbd.....",
    "....LLWbbdLL....",
    "..LLLMmDDmMML...",
    ".LLMMm....mMML..",
    ".LMMm......mMMm.",
    "LMMm........mMMm",
    "LMMm........mMMD",
    "LMMm........mMMD",
    "LMMm........mMMD",
    ".LMMm......mMMD.",
    ".mMMMm....mMMDD.",
    "..mMMMMMMMMDDD..",
    "...DmMMMMMMDDD..",
    ".....DDDDDD....."
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    grid = new Array(S * S).fill("");
    post = [];
    const bob = f >= 12 && f < 36 ? -1 : 0;
    const ox = 4, oy = 4 + bob;

    art(ox, oy, ringRows);

    // 銀の台座と宝石の立体感
    px(ox + 6, oy + 3, PAL.W);
    px(ox + 9, oy + 3, PAL.L);
    px(ox + 7, oy + 1, PAL.W);

    // 銀の輪と青い宝石が交互にきらりと輝く
    if (f < 24) {
      // 銀の輪のターン
      const sw = f - 2;
      if (sw >= 0 && sw < 14) {
        const rx = ox + 1 + Math.min(11, Math.floor(sw * 0.85));
        const ry = oy + 12 - Math.abs(Math.floor(sw * 0.6) - 4);
        if (grid[ry * S + rx]) px(rx, ry, PAL.W);
      }
      if (f >= 6 && f < 16) star(ox + 1, oy + 9, PAL.Y, f >= 9 && f < 13);
    } else {
      // 青い宝石のターン
      px(ox + 6, oy, PAL.W);
      px(ox + 7, oy + 1, PAL.W);
      px(ox + 8, oy + 1, PAL.C);
      if (f >= 28 && f < 40) star(ox + 8, oy, PAL.C, f >= 31 && f < 37);
    }

    flush();
    return canvas;
  };
})();
return equip_silver_ring_8bit;
},
function(){
const equip_hero_cape_red_8bit = (() => {
  // 勇者の赤マント　12fps・48コマ
  const S = 24, N = 48;
  const K = "#26111c";
  const PAL = {
    L: "#ff6675", R: "#e32b3f", r: "#b31930", D: "#7a0e24",
    G: "#ffe57a", g: "#d99722", b: "#9e6412", H: "#fff9cc"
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

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    grid = new Array(S * S).fill("");
    post = [];
    const ph = (f / N) * Math.PI * 2;

    // 裾に向けて波打ち広がる深紅のマント本体
    for (let row = 0; row < 15; row++) {
      const t = row / 14;
      const sway = Math.round(Math.sin(ph - t * 2.2) * (0.2 + t * 1.4));
      const half = Math.round(4.5 + t * 3.1);
      const cx = 11 + sway;
      const y = 5 + row;

      for (let dx = -half; dx <= half; dx++) {
        const x = cx + dx;
        const u = dx / Math.max(1, half);
        // 波打つ裾の金縁
        const waveEnd = 13 + Math.round(Math.sin(u * Math.PI * 2 + ph) * 0.8);
        if (row > waveEnd) continue;

        let c = PAL.R;
        if (row >= waveEnd - 1) c = row === waveEnd ? PAL.g : PAL.G;
        else if (u < -0.58) c = PAL.L;
        else if (u > 0.55) c = PAL.D;
        else {
          const fold = Math.sin(u * Math.PI * 2.5 - ph * 0.8);
          if (fold > 0.45) c = PAL.L;
          else if (fold < -0.45) c = PAL.r;
        }
        px(x, y, c);
      }
    }

    // 上部の金の留め具と垂れる鎖
    for (let x = 7; x <= 15; x++) {
      const drop = (x >= 9 && x <= 13) ? 6 : 5;
      px(x, drop, (x === 10 || x === 12) ? PAL.H : PAL.G);
      if (drop === 6) px(x, 5, PAL.r);
    }
    // 左右の丸い肩留め金
    px(6, 4, PAL.H); px(7, 4, PAL.G); px(6, 5, PAL.G); px(7, 5, PAL.g);
    px(15, 4, PAL.G); px(16, 4, PAL.G); px(15, 5, PAL.g); px(16, 5, PAL.b);

    // 留め具と裾のきらめき
    if (f >= 8 && f < 16) dot(6, 4, PAL.H);
    if (f >= 28 && f < 36) dot(16, 4, PAL.H);

    flush();
    return canvas;
  };
})();
return equip_hero_cape_red_8bit;
},
function(){
const tool_red_potion_8bit = (() => {
  // 赤い回復薬　12fps・48コマ
  const S = 24, N = 48;
  const K = "#24172b";
  const PAL = {
    C: "#ebbb85", c: "#c7894c", d: "#8c5626",
    T: "#d4ab70", t: "#8c6538",
    W: "#ffffff", G: "#e8f4ff", g: "#b5d6f2", s: "#7da1cc",
    P: "#ff8c99", R: "#ff334b", r: "#cc1833", D: "#870c22",
    B: "#ffe0e6"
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

  const flaskRows = [
    ".....Cccd.....",
    ".....ccdd.....",
    "....GgGGgs....",
    ".....TTttT....",
    ".....GgGGgs...",
    "...GGGggggss..",
    "..GGWWgggggss.",
    ".GGWGGggggggss",
    ".GRRRRRRRRRrrs",
    "GRRRRRRRRRRRrD",
    "GRRRRRRRRRRRrD",
    "GRRRRRRRRRRRrD",
    "GRRRRRRRRRRrrD",
    ".gRRRRRRRRrrD.",
    "..grrrrrrrDD..",
    "...DDDDDDDD..."
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    grid = new Array(S * S).fill("");
    post = [];
    const ph = (f / N) * Math.PI * 2;
    const ox = 5, oy = 4;

    art(ox, oy, flaskRows);

    // 麻紐の結び端（右へちょこんと出る）
    px(ox + 10, oy + 4, PAL.t);

    // ゆらめく液面の明るいメニスカス
    for (let i = 1; i <= 12; i++) {
      const wave = Math.round(Math.sin(ph * 2 + i * 0.55) * 0.6);
      const yTop = oy + 8 + wave;
      if (i >= 2 && i <= 11) {
        if (wave > 0) px(ox + i, oy + 8, PAL.g);
        px(ox + i, yTop, i <= 4 ? PAL.B : PAL.P);
      }
    }

    // ガラス側面の白い曲線ハイライト
    px(ox + 3, oy + 7, PAL.W);
    px(ox + 2, oy + 8, PAL.W);
    px(ox + 2, oy + 9, PAL.W);
    px(ox + 2, oy + 10, PAL.B);
    px(ox + 3, oy + 12, PAL.P);

    // 赤液から昇る小さな気泡
    const b1 = f % 24;
    const b1x = ox + 6 + Math.round(Math.sin(b1 * 0.5));
    const b1y = oy + 14 - Math.floor(b1 * 0.25);
    if (b1y >= oy + 9 && b1y <= oy + 14) px(b1x, b1y, b1 < 12 ? PAL.B : PAL.W);

    const b2 = (f + 12) % 24;
    const b2x = ox + 9 + Math.round(Math.cos(b2 * 0.5) * 0.7);
    const b2y = oy + 13 - Math.floor(b2 * 0.22);
    if (b2y >= oy + 9 && b2y <= oy + 13) px(b2x, b2y, PAL.B);

    // 立ち昇る小さな光粒
    const s1 = f % 24;
    if (s1 < 18) dot(ox + 12, oy + 6 - Math.floor(s1 / 4), s1 < 10 ? PAL.B : PAL.W);
    const s2 = (f + 10) % 24;
    if (s2 >= 4 && s2 < 16) dot(ox + 2, oy + 5 - Math.floor((s2 - 4) / 4), PAL.W);

    flush();
    return canvas;
  };
})();
return tool_red_potion_8bit;
},
function(){
const tool_blue_potion_8bit = (() => {
  // 青い魔力薬　12fps・48コマ
  const S = 24, N = 48;
  const K = "#171a33";
  const PAL = {
    C: "#ebbb85", c: "#c7894c", d: "#8c5626",
    W: "#ffffff", G: "#f0f8ff", g: "#bad9f7", s: "#7c9fc9",
    L: "#9eeeff", B: "#33b1ff", b: "#176cd9", D: "#0e3c8f"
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
    dot(x, y, PAL.W);
    if (full) {
      dot(x - 1, y, PAL.L); dot(x + 1, y, PAL.L);
      dot(x, y - 1, PAL.L); dot(x, y + 1, PAL.L);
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

  // ひし形カットの美しい魔力薬瓶
  const diamondRows = [
    "......Cccd......",
    "......ccdd......",
    ".....GgGGgs.....",
    "......GGgs......",
    ".....GGgggs.....",
    "....GGWggggs....",
    "...GGWggggggs...",
    "..GGWggggggggs..",
    ".GLLLLLLLLLLbbs.",
    "GWBBBBBBBBBBbbDs",
    ".GLLBBBBBBbbbDD.",
    "..GLBBbBBbbbDD..",
    "...GBBbbbbDDD...",
    "....GbbbbDDD....",
    ".....GbbDDD.....",
    "......DDDD......"
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    grid = new Array(S * S).fill("");
    post = [];
    const ph = (f / N) * Math.PI * 2;
    const ox = 4, oy = 4;

    art(ox, oy, diamondRows);

    // ひし形の面取りカットのハイライト
    px(ox + 3, oy + 7, PAL.W);
    px(ox + 2, oy + 8, PAL.W);
    px(ox + 4, oy + 6, PAL.W);

    // 波打つ青い液面
    for (let i = 1; i <= 14; i++) {
      if (i < 2 || i > 13) continue;
      const wv = Math.round(Math.sin(ph * 2 - i * 0.6) * 0.65);
      const yy = oy + 8 + wv;
      if (wv > 0) px(ox + i, oy + 8, PAL.g);
      px(ox + i, yy, i <= 5 ? PAL.W : PAL.L);
    }

    // 内部で神秘的に脈打つひし形の光
    const glow = Math.sin(ph * 2) > 0;
    px(ox + 7, oy + 10, glow ? PAL.W : PAL.L);
    px(ox + 6, oy + 11, glow ? PAL.L : PAL.B);
    px(ox + 7, oy + 11, PAL.L);
    px(ox + 8, oy + 11, glow ? PAL.L : PAL.B);
    px(ox + 7, oy + 12, glow ? PAL.L : PAL.B);

    // きらめく星光（肩と瓶の下側）
    if (f >= 4 && f < 16) star(ox + 12, oy + 5, f >= 7 && f < 13);
    if (f >= 28 && f < 40) star(ox + 3, oy + 12, f >= 31 && f < 37);

    flush();
    return canvas;
  };
})();
return tool_blue_potion_8bit;
},
function(){
const tool_green_potion_8bit = (() => {
  // 緑の解毒薬　12fps・48コマ
  const S = 24, N = 48;
  const K = "#162420";
  const PAL = {
    C: "#ebbb85", c: "#c7894c", d: "#8c5626",
    T: "#8c663b",
    l: "#b8ff85", G: "#66d94c", g: "#2e9436",
    W: "#ffffff", Q: "#eefcf7", q: "#b5e6d7", s: "#75a89b",
    M: "#9effc7", E: "#26d97a", e: "#109454", D: "#0b633c"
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

  // 細長い丸底の薬瓶（赤の丸瓶・青のひし形と形をしっかり差別化）
  const slenderRows = [
    "....Ccd.....",
    "....ccd.....",
    "...QqQqs....",
    "....Qqs.....",
    "....TTt.....",
    "....Qqs.....",
    "...QWqqs....",
    "...Qqqqs....",
    "..QWqqqqs...",
    "..Qqqqqqs...",
    ".QMMMMMMes..",
    ".QEEEEEEeeD.",
    "QEEEEEEeeeD.",
    "QEEEEEEeeeD.",
    ".qEEEEeeeD..",
    "..qeeeeDD...",
    "...DDDDD...."
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    grid = new Array(S * S).fill("");
    post = [];
    const ph = (f / N) * Math.PI * 2;
    const leafSway = Math.round(Math.sin(ph));
    const ox = 5, oy = 3;

    art(ox, oy, slenderRows);

    // 首に結んだ若葉の飾り（ふわりと揺れる）
    px(ox + 7, oy + 4, PAL.g);
    px(ox + 8, oy + 4, PAL.G);
    px(ox + 9, oy + 3 + leafSway, PAL.l);
    px(ox + 10, oy + 3 + leafSway, PAL.G);
    px(ox + 9, oy + 4 + leafSway, PAL.G);
    px(ox + 10, oy + 4 + leafSway, PAL.g);
    px(ox + 11, oy + 3 + leafSway, PAL.G);
    // もう一枚の小さな葉
    px(ox + 8, oy + 5, PAL.G);
    px(ox + 9, oy + 6 + (leafSway > 0 ? 1 : 0), PAL.g);

    // 細長い瓶壁のシャープな白いツヤ
    px(ox + 2, oy + 10, PAL.W);
    px(ox + 1, oy + 11, PAL.W);
    px(ox + 1, oy + 12, PAL.M);
    px(ox + 2, oy + 14, PAL.M);

    // エメラルド色の薬液の穏やかな波
    for (let i = 2; i <= 8; i++) {
      const wv = Math.round(Math.sin(ph * 2 + i * 0.7) * 0.5);
      px(ox + i, oy + 10 + wv, i <= 4 ? PAL.W : PAL.M);
      if (wv > 0) px(ox + i, oy + 10, PAL.q);
    }

    // 清らかな小さな泡が瓶底から昇る
    const b1 = f % 24;
    const b1y = oy + 15 - Math.floor(b1 * 0.25);
    const b1x = ox + 4 + Math.round(Math.sin(b1 * 0.6) * 0.6);
    if (b1y >= oy + 10 && b1y <= oy + 15) px(b1x, b1y, PAL.W);

    const b2 = (f + 12) % 24;
    const b2y = oy + 14 - Math.floor(b2 * 0.22);
    const b2x = ox + 6;
    if (b2y >= oy + 10 && b2y <= oy + 14) px(b2x, b2y, PAL.M);

    // 液面の上へ抜け出る小さな清涼の光粒
    const s = f % 24;
    if (s >= 6 && s < 20) dot(ox + 5 + (s % 6 < 3 ? 0 : 1), oy + 8 - Math.floor((s - 6) / 4), PAL.M);
    if (f >= 30 && f < 38) dot(ox + 11, oy + 2 + leafSway, PAL.W);

    flush();
    return canvas;
  };
})();
return tool_green_potion_8bit;
},
function(){
const tool_gold_key_8bit = (() => {
  // 金の鍵　12fps・48コマ
  const S = 24, N = 48;
  const K = "#291c12";
  const PAL = {
    W: "#ffffff", H: "#fff5b3", G: "#ffd84f", g: "#e39f1e", b: "#a66310", d: "#753f0c"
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
    dot(x, y, PAL.W);
    if (full) {
      dot(x - 1, y, PAL.H); dot(x + 1, y, PAL.H);
      dot(x, y - 1, PAL.H); dot(x, y + 1, PAL.H);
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

  const keyRows = [
    "...............HH",
    "..............HGG",
    ".............HGgG",
    "............HGgbG",
    "...........HGg..b",
    "..........HGgb.Gb",
    ".........HGgb.gb.",
    "........HGgb..b..",
    "..HHH..HGgb......",
    ".HGGGHGGgb.......",
    "HGg.gHGgb........",
    "HG.g.Ggb.........",
    "Hgg.gGgb.........",
    "HGg.GGg..........",
    ".HGGGgb..........",
    "..bggb...........",
    "...bb............"
  ];

  const shaftPts = [
    [7, 10], [8, 9], [9, 8], [10, 7], [11, 6], [12, 5], [13, 4], [14, 3], [15, 2], [16, 1]
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    grid = new Array(S * S).fill("");
    post = [];
    const ph = (f / N) * Math.PI * 2;
    const dy = Math.round(Math.sin(ph));
    const ox = 3, oy = 4 + dy;

    art(ox, oy, keyRows);

    // 持ち手の唐草模様の透かし穴をくっきりさせる（枠のつながりを保護）
    px(ox + 1, oy + 11, PAL.G); px(ox + 2, oy + 11, PAL.H);
    px(ox + 3, oy + 11, PAL.g);
    px(ox + 2, oy + 10, PAL.g);
    px(ox + 4, oy + 12, PAL.G);
    px(ox + 2, oy + 13, PAL.g);
    // 歯の段差をはっきり見せる
    px(ox + 14, oy + 3, PAL.g);
    px(ox + 15, oy + 3, PAL.G);
    px(ox + 16, oy + 3, PAL.b);
    px(ox + 13, oy + 4, PAL.g);
    px(ox + 14, oy + 5, PAL.G);
    px(ox + 15, oy + 5, PAL.b);
    px(ox + 12, oy + 6, PAL.G);
    px(ox + 13, oy + 6, PAL.g);
    px(ox + 14, oy + 6, PAL.b);

    // 鍵全体を流れる輝く黄金のツヤ
    const idx = Math.floor((f % 24) * 0.6) - 1;
    for (let k = 0; k < 2; k++) {
      const p = shaftPts[idx + k];
      if (!p) continue;
      px(ox + p[0], oy + p[1], PAL.W);
    }

    // 金色の星光が交互に瞬く
    if (f >= 4 && f < 16) star(ox + 1, oy + 7, f >= 7 && f < 13);
    if (f >= 24 && f < 36) star(ox + 16, oy + 6, f >= 27 && f < 33);

    flush();
    return canvas;
  };
})();
return tool_gold_key_8bit;
}
]);
