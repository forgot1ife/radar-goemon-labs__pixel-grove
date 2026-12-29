window.pixelBatch("7321-8bit",[
function(){
const volcanic_hot_spring_mist_8bit = (() => {
  // 赤い紅葉と青い湯けむり地獄谷　12fps・48コマ
  const S = 24, N = 48;
  const K = "#2a1828";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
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
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const c = out[y * S + x];
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }

  const base = [
    "...ssssssssssss...",
    ".ssSSssHHHHssSSss.",
    ".SroRSssWWssSRorS.",
    "sRoorSHHWWWHroorRs",
    "srRRrsSSWWSSsRRrRs",
    "srrssSSssssSSssrrs",
    "rRsSSsbbbbbbSSsRro",
    "oRrSsbBBBBBBbsSrRo",
    "drrsbBBBBBBBBbsrrd",
    "dRrsBBBBCCBBBBsRrd",
    "dorsBBBCCCCBBBsrod",
    "dorSBBCccccCCBSrod",
    "ddRBBccWWWWccBBRdd",
    "ddoRBcCCWWCCcBRodd",
    "dRRRBCCCCCCCCBRRRd",
    ".dRRrBBBBBBBBrRRd.",
    ".dddrBBBBBBBBrddd.",
    "...dddddddddddd..."
  ];
  const PAL = {
    s: "#283260", S: "#445890", H: "#7c90c0", W: "#fff2cc",
    r: "#942426", R: "#d4382c", o: "#f27c38", d: "#582022",
    b: "#105c88", B: "#1890ba", C: "#46cce4", c: "#96eefa"
  };

  function steam(cx, topY, botY, f, phase) {
    const span = botY - topY + 1;
    for (let k = 0; k < span; k++) {
      const u = (k + (f / N) * span * 2 + phase) % span;
      const y = Math.round(botY - u);
      const prog = u / span;
      const drift = Math.round(Math.sin(prog * Math.PI * 2 + f * Math.PI / 12 + phase) * 0.9);
      const x = cx + drift;
      px(x, y, prog < 0.7 ? "#ffffff" : "#dceaff");
      if (prog > 0.15 && prog < 0.85) {
        px(x + ((k + phase) % 2 === 0 ? 1 : -1), y, prog < 0.5 ? "#e0eefb" : "#a4badc");
      }
      if (prog > 0.35 && prog < 0.72) {
        px(x - 1, y, "#e8f2fc");
      }
    }
  }

  function scene(f) {
    for (let j = 0; j < base.length; j++) {
      const row = base[j];
      for (let i = 0; i < row.length; i++) {
        const c = PAL[row[i]];
        if (c) px(3 + i, 3 + j, c);
      }
    }
    // 揺れる青い水面
    const w = f % 24;
    const shift = Math.round(Math.sin(w * Math.PI / 12));
    px(9 + shift, 15, "#e6fcff");
    px(10 + shift, 15, "#96eefa");
    px(12 - shift, 16, "#e6fcff");
    px(13 - shift, 16, "#96eefa");
    px(10 + (shift > 0 ? 1 : 0), 17, "#46cce4");
    px(11 + (shift > 0 ? 1 : 0), 17, "#e6fcff");

    // 赤と橙の紅葉の揺らめき
    const leaf = Math.sin(f * Math.PI / 12);
    if (leaf > 0.35) { px(5, 6, "#ffa858"); px(17, 6, "#ffa858"); px(4, 7, "#f27c38"); }
    if (leaf < -0.35) { px(4, 6, "#e84838"); px(18, 7, "#f27c38"); }

    // 立ち昇る湯けむり
    steam(10, 5, 14, f, 0);
    steam(13, 6, 15, f, 4);
    steam(11, 8, 15, f, 7);
    if (f % 16 < 8) px(9, 4, "#eef4ff");
    if ((f + 8) % 16 < 8) px(14, 5, "#eef4ff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return volcanic_hot_spring_mist_8bit;
},
function(){
const brass_towel_ring_holder_8bit = (() => {
  // 壁掛けの丸い真鍮タオルリング　12fps・48コマ
  const S = 24, N = 48;
  const K = "#2c1d18";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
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
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const c = out[y * S + x];
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }

  const ringRows = [
    ".....bHBb.....",
    "....bHYYHb....",
    "...bHYGGYHb...",
    "..bHgg..ggHb..",
    ".bHYg....gYHb.",
    "bHGg......gGHb",
    "bGg........gGb",
    "bGg........gGb",
    "bGg........gGb",
    ".bg........gb."
  ];
  const BRASS = {
    b: "#784414", g: "#a86c1c", G: "#d89c28", Y: "#f4c848", H: "#fff0a0"
  };

  function scene(f) {
    // 丸い真鍮の壁金具とリング
    for (let j = 0; j < ringRows.length; j++) {
      const row = ringRows[j];
      for (let i = 0; i < row.length; i++) {
        const c = BRASS[row[i]];
        if (c) px(5 + i, 3 + j, c);
      }
    }
    // 金具を滑る光沢
    const gl = f % 24;
    if (gl >= 2 && gl <= 5) { px(10, 4, "#ffffff"); px(11, 4, "#fff6c8"); }
    if (gl >= 10 && gl <= 13) { px(6, 7, "#ffffff"); px(7, 6, "#fff6c8"); }
    if (gl >= 16 && gl <= 19) { px(17, 7, "#fff6c8"); }

    // そよ風でふわりと揺れる白いワッフルタオル
    const sway = Math.sin(f * Math.PI / 12);
    for (let j = 0; j < 10; j++) {
      const y = 10 + j;
      const t = j / 9;
      const dx = Math.round(sway * t * t * 1.15);
      const half = 4;
      for (let i = -half; i <= half; i++) {
        const x = 11 + i + dx;
        if (j === 0 && Math.abs(i) === 4) continue;
        let col = "#f8fbff";
        if ((i + j) % 2 === 0 && j >= 1 && j <= 7) col = "#d6e2f2";
        if (j === 0) col = "#dce8f6";
        if (i === -half || i === half) col = "#b4c6de";
        if (i === half && j >= 2) col = "#94acc8";
        if (i === -2 && j >= 2 && j <= 6) col = "#c2d2e8";
        if (i === 1 && j >= 3 && j <= 6) col = "#c2d2e8";
        // 裾の青金ライン
        if (j === 7) col = (Math.abs(i) % 2 === 0) ? "#e8b434" : "#4a7cc4";
        if (j === 8) col = "#eaf0fa";
        if (j === 9) col = (i % 2 === 0) ? "#b8c8dc" : "#dce6f4";
        px(x, y, col);
      }
    }
    if (sway > 0.5) px(16, 18, "#dce6f4");
    if (sway < -0.5) px(7, 18, "#dce6f4");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return brass_towel_ring_holder_8bit;
},
function(){
const painted_wooden_birdhouse_8bit = (() => {
  // 花模様の小さな壁掛け巣箱飾り　12fps・48コマ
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

  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) out[y * S + x] = c;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const c = out[y * S + x];
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }

  const house = [
    "......yY........",
    ".....yrRr.......",
    "....rRRPrr......",
    "...rRRPPRrr.....",
    "..rRRRPPRRRr....",
    ".rRRRPbbPRRRr...",
    "rRRRPbbbbPRRRr..",
    "rRRPbbOObbPRRr..",
    ".rRbBOOOOBbRr...",
    "..bBbOOOOoBBb...",
    "..bBbbOOBbBBb...",
    "..bBbfbbgBbbB...",
    "..bBbPbbgBbbB...",
    "..bBbgbbpBbBB...",
    "..bBBbbbbBBBb...",
    "..wwwwwwwwwww...",
    ".wwWWwWWwWWww...",
    "..w..w...w..w..."
  ];
  const PAL = {
    y: "#e8a828", Y: "#fff080",
    r: "#8c1e2a", R: "#cc343c", P: "#f0685c",
    b: "#5aa8de", B: "#326c9e",
    O: "#22141e", o: "#7c4828",
    f: "#ff88a8", p: "#ffe050", g: "#54b878",
    w: "#7c4422", W: "#c47c44"
  };

  function sparkle(x, y, stage) {
    if (stage <= 0) return;
    dot(x, y, "#ffffff");
    if (stage >= 2) {
      dot(x - 1, y, "#fff288");
      dot(x + 1, y, "#fff288");
      dot(x, y - 1, "#fff288");
      dot(x, y + 1, "#fff288");
    }
  }

  function scene(f) {
    const sway = Math.round(Math.sin(f * Math.PI / 24) * 0.55);
    for (let j = 0; j < house.length; j++) {
      const row = house[j];
      for (let i = 0; i < row.length; i++) {
        const c = PAL[row[i]];
        if (c) px(4 + i + (j >= 1 ? sway : 0), 3 + j, c);
      }
    }
    // 小花を左右に明るく添える
    px(7 + sway, 13, "#ff92b2"); px(7 + sway, 14, "#54b878");
    px(13 + sway, 14, "#ffe254"); px(13 + sway, 15, "#54b878");

    // 止まり木が小さく揺れる
    const perchShift = Math.round(Math.sin(f * Math.PI / 12) * 0.7);
    px(10 + sway, 14, "#8a4d28");
    px(10 + sway, 15, "#b86d38");
    px(10 + sway + perchShift, 16, "#e09c5c");

    // 巣穴のまわりで静かに舞う小さな星光（屋根を崩さない）
    const s1 = (f >= 6 && f < 16) ? (f < 11 ? 2 : 1) : 0;
    const s2 = (f >= 20 && f < 30) ? (f < 25 ? 2 : 1) : 0;
    const s3 = (f >= 34 && f < 44) ? (f < 39 ? 2 : 1) : 0;
    sparkle(9, 11, s1);
    sparkle(13, 10, s2);
    sparkle(11, 13, s3);

    if (f >= 20 && f <= 26) px(11 + sway, 4, "#fff8d8");
    if (f % 12 < 4) px(10 + sway, 3, "#ffffff");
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
return painted_wooden_birdhouse_8bit;
},
function(){
const desert_solar_glider_8bit = (() => {
  // 青い太陽翼が広がる無人滑空機　12fps・48コマ
  const S = 24, N = 48;
  const K = "#181e38";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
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
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const c = out[y * S + x];
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }

  function scene(f) {
    const bob = Math.round(Math.sin(f * Math.PI / 24) * 0.65);
    const flex = Math.round(Math.sin(f * Math.PI / 12) * 0.65);
    const sh = Math.floor(f / 3) % 14;

    // 左下へ伸びる青い太陽主翼
    for (let i = 0; i < 8; i++) {
      const x = 3 + i;
      const y = 16 - Math.floor(i * 0.62) + bob - (i < 3 ? flex : 0);
      const grid = i % 2 === 0;
      px(x, y, i === 0 ? "#ffffff" : "#b8dcff");
      px(x, y + 1, grid ? "#1a3c8c" : "#2f74da");
      px(x, y + 2, grid ? "#2e6cd0" : "#183878");
      if (i === sh || i === sh - 1) px(x, y + 1, "#ffffff");
    }

    // 右上へ伸びる青い太陽主翼
    for (let i = 0; i < 9; i++) {
      const x = 12 + i;
      const y = 11 - Math.floor(i * 0.62) + bob - (i > 5 ? flex : 0);
      const grid = i % 2 === 0;
      px(x, y, i === 8 ? "#ffffff" : "#b8dcff");
      px(x, y + 1, grid ? "#1a3c8c" : "#2f74da");
      px(x, y + 2, grid ? "#2e6cd0" : "#183878");
      if (i + 7 === sh || i + 7 === sh - 1) px(x, y + 1, "#ffffff");
    }

    // 細長い真っ白な胴体（左上から右下へ）
    const fuse = [
      [4, 9, "#eef6ff"], [5, 9, "#ffffff"], [5, 10, "#9ab4d6"],
      [6, 10, "#ffffff"], [7, 10, "#ffffff"], [7, 11, "#9ab4d6"],
      [8, 10, "#4078bc"], [8, 11, "#ffffff"],
      [9, 11, "#ffffff"], [9, 12, "#8ca4c8"],
      [10, 11, "#ffffff"], [11, 11, "#eef4fc"], [11, 12, "#dce8f6"],
      [12, 12, "#ffffff"], [12, 13, "#96aecf"],
      [13, 12, "#eef4fc"], [13, 13, "#8ca4c8"],
      [14, 13, "#ffffff"], [15, 13, "#dce8f6"], [15, 14, "#8ca4c8"],
      [16, 13, "#b4c8e2"], [16, 14, "#7c94bc"]
    ];
    for (const [bx, by, bc] of fuse) px(bx, by + bob, bc);

    // 尾翼（右端の小さな白いVテール）
    px(17, 13 + bob, "#ffffff");
    px(18, 12 + bob, "#ffffff");
    px(18, 13 + bob, "#96aecf");
    px(17, 14 + bob, "#8ca4c8");
    px(18, 14 + bob, "#dce8f6");
    px(19, 14 + bob, "#ffffff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return desert_solar_glider_8bit;
},
function(){
const banded_collar_linen_8bit = (() => {
  // 立ち襟の生成りリネンシャツ　12fps・48コマ
  const S = 24, N = 48;
  const K = "#2d241c";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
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
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const c = out[y * S + x];
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }

  const shirt = [
    ".....DDDDDD.....",
    "....DnnnnnnD....",
    "...WLccWWccLW...",
    "..LLLCcBBcCLLL..",
    ".LLWLLWLLWLLWLL.",
    ".LWWLLWBBWLLWWL.",
    "LLWLLLWLLWLLLWLL",
    "LWWLLLWBBWLLLWLL",
    "LwWLLLWLLWLLLWwL",
    "LswLLLWBBWLLLwsL",
    "ssLLLsWLLWsLLLss",
    "...LLLWBBWLLL...",
    "...LLLWLLWLLL...",
    "...LLsWBBWsLL...",
    "...sLLWLLWLLs...",
    "...sssWWWWsss...",
    "....ssssssss...."
  ];
  const PAL = {
    D: "#6d5844", n: "#a88f70",
    W: "#fffaf0", L: "#f0e4cc", C: "#e2d2b4", c: "#c4ae8c", s: "#b89f7c",
    B: "#ffffff"
  };

  function scene(f) {
    const breeze = Math.sin(f * Math.PI / 12);
    const swayL = breeze > 0.4 ? 1 : 0;
    const swayR = breeze < -0.4 ? -1 : 0;
    const hemShift = Math.round(breeze * 0.7);

    for (let j = 0; j < shirt.length; j++) {
      const row = shirt[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === ".") continue;
        let dx = 0;
        if (j >= 7 && j <= 10 && i <= 1) dx = swayL;
        if (j >= 7 && j <= 10 && i >= 14) dx = swayR;
        if (j >= 14) dx = hemShift;
        let col = PAL[ch];
        if (breeze > 0.5 && ch === "L" && (i === 5 || i === 11) && j >= 5 && j <= 14) col = "#fffaf0";
        if (breeze < -0.5 && ch === "W" && i === 4 && j >= 6 && j <= 12) col = "#f0e4cc";
        px(4 + i + dx, 4 + j, col);
      }
    }
    // 胸ポケット（右側）
    px(13, 10, "#b89f7c"); px(14, 10, "#b89f7c"); px(15, 10, "#b89f7c");
    px(13, 11, "#fffaf0"); px(14, 11, "#f0e4cc"); px(15, 11, "#c4ae8c");
    px(13, 12, "#c4ae8c"); px(14, 12, "#b89f7c"); px(15, 12, "#b89f7c");

    // 貝ボタンの縦並び
    const btnY = [7, 9, 11, 13, 15, 17];
    const lit = Math.floor(f / 8) % btnY.length;
    btnY.forEach((by, idx) => {
      px(11 + (by >= 18 ? hemShift : 0), by, idx === lit ? "#ffffff" : "#cfdce9");
    });
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return banded_collar_linen_8bit;
},
function(){
const ear_thermometer_cover_8bit = (() => {
  // 体温計の保護カバー小箱　12fps・48コマ
  const S = 24, N = 48;
  const K = "#18243c";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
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
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const c = out[y * S + x];
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }

  function cone(cx, baseY, tall) {
    const h = tall ? 5 : 4;
    px(cx, baseY - h, "#ffffff");
    px(cx, baseY - h + 1, "#e8f8ff");
    if (h >= 5) px(cx, baseY - 3, "#d6f2ff");
    px(cx - 1, baseY - 2, "#ffffff");
    px(cx, baseY - 2, "#b8e6ff");
    px(cx + 1, baseY - 2, "#5ba2dc");
    px(cx - 1, baseY - 1, "#d8eeff");
    px(cx, baseY - 1, "#98d4fc");
    px(cx + 1, baseY - 1, "#4486c6");
  }

  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }

  function scene(f) {
    const pop = Math.round(pulse(f, 4, 10, 26, 36) * 2);
    // 奥の開口部
    for (let x = 6; x <= 14; x++) px(x, 8, "#224670");
    for (let x = 7; x <= 15; x++) px(x, 7, "#162e4c");

    // 3本の透明な円錐チップカバー
    cone(7, 9, false);
    cone(14, 9, false);
    cone(10, 9 - pop, true);

    // せり出したときの光沢
    if (pop >= 2 && f >= 12 && f <= 26) {
      const sh = Math.floor((f - 12) / 3);
      px(10, 3 + (sh % 3), "#ffffff");
      if (sh === 1 || sh === 2) {
        px(13, 4, "#ffffff");
        px(12, 4, "#c8f0ff");
        px(14, 4, "#c8f0ff");
      }
    }

    // 正面（白と水色）と側面（濃い水色）
    for (let y = 9; y <= 20; y++) {
      for (let x = 6; x <= 14; x++) {
        let c = "#ffffff";
        if (y === 9) c = "#eaf4ff";
        else if (y >= 17) c = "#408ad0";
        else if (y === 16) c = "#8ac6f0";
        else if (x === 6) c = "#e2edf8";
        else if (x === 14) c = "#c8dcef";
        px(x, y, c);
      }
      const sy = y - 1;
      px(15, sy, y >= 17 ? "#2a649e" : "#5a9cd4");
      px(16, sy, y >= 17 ? "#225288" : "#4484be");
    }
    px(15, 20, "#204a78");
    for (let y = 9; y <= 18; y++) px(17, y, y >= 16 ? "#225288" : "#3c7ab4");

    // 清潔な青い医療十字マーク（白地にくっきり映える）
    px(9, 11, "#2e8ce0");
    px(7, 13, "#2e8ce0"); px(8, 13, "#2e8ce0"); px(9, 13, "#2e8ce0"); px(10, 13, "#2e8ce0"); px(11, 13, "#2e8ce0");
    px(9, 12, "#2e8ce0"); px(9, 14, "#2e8ce0"); px(9, 15, "#2e8ce0");
    px(8, 12, "#74bcf4"); px(10, 12, "#74bcf4");
    px(8, 14, "#74bcf4"); px(10, 14, "#74bcf4");
    // 横ラベル細線
    px(12, 12, "#9ec4e6"); px(13, 12, "#9ec4e6");
    px(12, 14, "#b8d6f0"); px(13, 14, "#b8d6f0");

    // 箱正面に走る細い艶
    if (f >= 30 && f <= 40) {
      const lx = 6 + (f - 30);
      for (let j = 0; j < 4; j++) {
        const sx = lx - j;
        if (sx >= 7 && sx <= 13) px(sx, 10 + j, "#e6f6ff");
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return ear_thermometer_cover_8bit;
},
function(){
const kids_house_frame_bed_8bit = (() => {
  // 屋根枠が可愛い家型子どもベッド　12fps・48コマ
  const S = 24, N = 48;
  const K = "#2d1e1c";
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

  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    // 外側の輪郭だけを囲み、屋根の内側の空間は明るく抜く
    const ext = new Array(S * S).fill(false);
    const q = [];
    for (let i = 0; i < S; i++) {
      q.push(i, (S - 1) * S + i, i * S, i * S + S - 1);
    }
    while (q.length) {
      const idx = q.pop();
      if (ext[idx] || g[idx]) continue;
      ext[idx] = true;
      const x = idx % S, y = Math.floor(idx / S);
      if (x > 0) q.push(idx - 1);
      if (x < S - 1) q.push(idx + 1);
      if (y > 0) q.push(idx - S);
      if (y < S - 1) q.push(idx + S);
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (ext[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) out[y * S + x] = c;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const c = out[y * S + x];
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }

  const WL = "#fff0dc", WM = "#e0bc94", WD = "#b08458", WS = "#7c5838";

  function scene(f) {
    // 枕とふっくら水色布団
    for (let x = 5; x <= 9; x++) {
      px(x, 14, "#ffffff");
      px(x, 15, x === 6 ? "#ffbbc8" : "#dce6f2");
    }
    for (let y = 14; y <= 17; y++) {
      for (let x = 9; x <= 17; x++) {
        let c = "#66ace2";
        if (y === 14) c = "#a8deff";
        if (x === 9) c = "#ffffff";
        if (y === 16) c = "#4a8ec8";
        if (y === 17) c = "#346fa6";
        px(x, y, c);
      }
    }
    // 布団の小さな光沢
    const gl = Math.floor(f / 8) % 3;
    px(11 + gl * 2, 14, "#eefaff");

    // ベッド木枠（側面・足元）
    for (let x = 4; x <= 17; x++) {
      px(x, 18, x % 2 === 0 ? WM : WD);
      px(x, 19, WS);
    }
    // 縦の白木フレーム（左・右・奥）
    for (let y = 9; y <= 20; y++) {
      px(4, y, y <= 18 ? WL : WM);
      px(17, y, WM);
      if (y <= 19) px(18, y, WD);
    }
    px(4, 20, WD); px(17, 20, WS); px(18, 20, WS);
    for (let y = 9; y <= 13; y++) px(6, y, WD);

    // 三角屋根の白木フレーム
    px(4, 8, WL); px(5, 7, WL); px(6, 6, WL); px(7, 5, WL);
    for (let x = 8; x <= 15; x++) px(x, 4, WL);
    px(15, 5, WL); px(16, 6, WL); px(17, 7, WL); px(18, 8, WM);
    // 内側の立体影
    px(6, 7, WM); px(7, 6, WM); px(8, 5, WD);
    px(14, 5, WD); px(15, 6, WM); px(16, 7, WM); px(17, 8, WD);

    // そっと揺れるカラフルな星ガーランド（背景を黒く塗らず透過）
    const sway = Math.sin(f * Math.PI / 12);
    const d1 = sway > 0.35 ? 1 : 0;
    const d2 = sway < -0.35 ? -1 : 0;
    const stringPts = [
      [6, 7], [7, 8], [8, 8], [9, 9], [10, 9],
      [11, 9], [12, 9], [13, 9], [14, 8], [15, 8], [16, 7]
    ];
    for (const [sx, sy] of stringPts) dot(sx, sy, "#7c5e54");

    const stars = [
      [8, 9 + d1, "#ff8aa8"],
      [11, 10 + d2, "#ffd838"],
      [14, 9 + d1, "#5ed894"]
    ];
    const lit = Math.floor(f / 8) % 3;
    stars.forEach(([sx, sy, col], idx) => {
      dot(sx, sy, idx === lit ? "#ffffff" : col);
      dot(sx, sy + 1, col);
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
return kids_house_frame_bed_8bit;
},
function(){
const brass_baritone_horn_8bit = (() => {
  // 豊かな丸音の小型バリトンホルン　12fps・48コマ
  const S = 24, N = 48;
  const K = "#2d1a14";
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

  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    // 管体の外側を中心に囲み、中央の抜け空間が潰れないようにする
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) out[y * S + x] = c;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const c = out[y * S + x];
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }

  const body = [
    "HHHHGGG.........",
    "HYdddYGG........",
    ".HYYYGHHGG......",
    "..bYYGHYGGYG...W",
    "..bYYGHY..GYG.GG",
    "..bYYGGY..GYGGG.",
    "..bYYGG.ssssGGG.",
    "..bYYGG.sGGsGG..",
    "..bYYGG.sGGsGG..",
    "..bYYGG.sGGsGG..",
    "..bYYGG.GGGGGG..",
    "..bYYGGGGGGGb...",
    "...bYYYYYYYbb...",
    "...bYYYYYYbb....",
    "....bbbbbbb....."
  ];
  const PAL = {
    H: "#fff4a8", Y: "#f4c438", G: "#cc8c1e", b: "#8a5216", d: "#663612",
    s: "#dce6f4", W: "#ffffff"
  };

  function scene(f) {
    for (let j = 0; j < body.length; j++) {
      const row = body[j];
      for (let i = 0; i < row.length; i++) {
        const c = PAL[row[i]];
        if (c) px(4 + i, 6 + j, c);
      }
    }
    // 3つの銀色ピストンが交互に上下する
    const p1 = (f >= 4 && f < 14) ? 1 : 0;
    const p2 = (f >= 16 && f < 26) ? 1 : 0;
    const p3 = (f >= 28 && f < 38) ? 1 : 0;
    const pistons = [[12, p1], [13, p2], [14, p3]];
    pistons.forEach(([x, press]) => {
      g[11 * S + x] = "";
      g[12 * S + x] = "";
      dot(x, 11 + press, "#ffffff");
      dot(x, 12 + press, "#98b0cc");
      dot(x, 13 + press, "#6a809c");
    });

    // ベルから昇る温かな金の音波
    const w1 = f % 24;
    if (w1 < 18) {
      const wy = w1 < 9 ? 4 : 3;
      const col = w1 < 9 ? "#ffe458" : "#fff6b0";
      dot(5, wy, col);
      dot(6, wy, "#ffffff");
      dot(7, wy, "#ffffff");
      dot(8, wy, col);
    }
    const w2 = (f + 12) % 24;
    if (w2 < 14) {
      const wy = w2 < 7 ? 4 : 2;
      dot(9, wy, "#ffd848");
      dot(10, wy, "#fff298");
    }
    // 管体のきらり
    if (f >= 10 && f <= 16) px(6, 17, "#ffffff");
    if (f >= 24 && f <= 30) px(11, 18, "#ffffff");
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
return brass_baritone_horn_8bit;
},
function(){
const sun_bear_crescent_8bit = (() => {
  // 胸に太陽模様のマレーグマ　12fps・48コマ
  const S = 24, N = 48;
  const K = "#12121e";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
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
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const c = out[y * S + x];
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }

  const bearHead = [
    ".ee......ee.",
    "eEeSHHHHSsEe",
    "eeSShhhhSSee",
    ".SShSSSShSS.",
    ".SSmmmmmmSS.",
    ".SSmmnnmmSS.",
    "..SSmmmmSS.."
  ];
  const bearBody = [
    ".SSYSSSSYSS.",
    ".SSYYSSYYSS.",
    "SSssYYYYssSS",
    "SSsSSssSSsSS",
    "SssSSSSSSssS",
    "sssSSSSSSsss",
    "psssSSSSsssp",
    "pPss.ss.ssPp",
    ".pp......pp."
  ];
  const PAL = {
    e: "#36405c", E: "#cfa678",
    S: "#343e5a", s: "#22283a", h: "#5e7098", H: "#788cb8",
    m: "#ecd0a6", n: "#12121e",
    Y: "#ffe040",
    p: "#506084", P: "#9cb0d0"
  };

  function scene(f) {
    const sway = Math.round(Math.sin(f * Math.PI / 24) * 0.65);
    const blink = (f >= 20 && f <= 22);
    const tongueStep = (f < 18) ? 2 : (f < 34) ? 1 : 2;

    // 胴体（どっしりおすわり・足は固定）
    for (let j = 0; j < bearBody.length; j++) {
      const row = bearBody[j];
      const dx = j < 6 ? sway : 0;
      for (let i = 0; i < row.length; i++) {
        const c = PAL[row[i]];
        if (c) px(6 + i + dx, 11 + j, c);
      }
    }
    // 胸の三日月模様に山吹色の立体影
    px(10 + sway, 12, "#f0a41c");
    px(13 + sway, 12, "#f0a41c");
    px(11 + sway, 13, "#f8b824");
    px(12 + sway, 13, "#f8b824");

    // 顔
    for (let j = 0; j < bearHead.length; j++) {
      const row = bearHead[j];
      for (let i = 0; i < row.length; i++) {
        const c = PAL[row[i]];
        if (c) px(6 + i + sway, 4 + j, c);
      }
    }
    // つぶらな瞳（ときどきまばたき）
    if (blink) {
      px(9 + sway, 7, "#12121e");
      px(14 + sway, 7, "#12121e");
    } else {
      px(9 + sway, 7, "#12121e"); px(9 + sway, 6, "#ffffff");
      px(14 + sway, 7, "#12121e"); px(14 + sway, 6, "#ffffff");
    }
    // ちょろりと出る長いピンクの舌
    px(12 + sway, 9, "#ff7c98");
    px(13 + sway, 10, "#ff8ca4");
    if (tongueStep >= 2) {
      px(13 + sway, 11, "#e85074");
      px(14 + sway, 11, "#ff9cb0");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return sun_bear_crescent_8bit;
},
function(){
const wind_carved_hoodoo_spire_8bit = (() => {
  // 赤い帽子岩の細長い尖塔地形　12fps・48コマ
  const S = 24, N = 48;
  const K = "#2b1414";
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

  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) out[y * S + x] = c;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const c = out[y * S + x];
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }

  const rock = [
    "....HHHHOOoo....",
    "...HHOOOOoORR...",
    "..HOOOOoOORRRd..",
    "..HOOOoOORRRdd..",
    "...oOORRRRddd...",
    "....ooRRRRdd....",
    "......OORd......",
    ".....HHOORd.....",
    ".....oOORRd.....",
    ".....HOORRd.....",
    ".....oORRRd.....",
    "....HOOORRRd....",
    "....oOORRRRd....",
    "....oORRRRdd....",
    "...gOORRRRddd...",
    "..rOORRRRddddd..",
    ".rRROORRRdddddd.",
    "rrrrrrrrrrrrrrrr"
  ];
  const PAL = {
    H: "#ffd098", O: "#f28e48", o: "#d06030", R: "#9a3a22",
    d: "#68241c", r: "#7e2c1e", g: "#5c8c44"
  };

  function scene(f) {
    for (let j = 0; j < rock.length; j++) {
      const row = rock[j];
      for (let i = 0; i < row.length; i++) {
        const c = PAL[row[i]];
        if (c) px(4 + i, 3 + j, c);
      }
    }
    // 柱のまわりをさらりと旋回する赤い砂埃（輪郭を崩さない）
    for (let k = 0; k < 5; k++) {
      const ph = ((f / N) + k * 0.2) * Math.PI * 2;
      const sx = Math.round(11.5 + Math.cos(ph) * 4.5);
      const sy = Math.round(12 + Math.sin(ph) * 1.2 - (k % 2) * 2);
      const front = Math.sin(ph) >= -0.25;
      if (front) {
        dot(sx, sy, k % 2 === 0 ? "#ffe0b4" : "#f2a66c");
      } else if (sx <= 8 || sx >= 16) {
        dot(sx, sy, "#d87a46");
      }
    }
    const w = f % 24;
    if (w < 12) {
      const x = 8 + Math.floor(w * 0.7);
      if (x >= 8 && x <= 16) dot(x, 10 + (w % 2), "#ffe8c0");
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
return wind_carved_hoodoo_spire_8bit;
}
]);
