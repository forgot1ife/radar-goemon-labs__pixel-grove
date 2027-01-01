window.pixelBatch("9801-8bit",[
function(){
const ui_bar_chart_8bit = (() => {
  // 縦棒グラフ　12fps・48コマ
  const S = 24, N = 48, K = "#1c1a38";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      const c = g[i] || ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S] ? K : "");
      if (!c) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  function spark(x, y, r) {
    ctx.fillStyle = "#ffb820";
    ctx.fillRect(x, y, 1, 1);
    if (r) {
      ctx.fillRect(x - 1, y, 3, 1);
      ctx.fillRect(x, y - 1, 1, 3);
    }
  }

  const bars = [
    { x: 3, h: 7, c: ["#9cc4ff", "#3d7bf0", "#2450b8"] },
    { x: 9, h: 11, c: ["#c2f7ff", "#2cc6f2", "#1580bd"] },
    { x: 15, h: 15, c: ["#bdf7a0", "#3fcc52", "#1c8540"] }
  ];

  function height(i, f) {
    const full = bars[i].h;
    if (f < 26) return full;
    const start = 31 + i * 4;
    if (f < start) return Math.max(2, Math.round(full - (full - 2) * Math.min(1, (f - 25) / 5)));
    const p = Math.min(1, (f - start) / 8);
    const back = 1 + 2.2 * Math.pow(p - 1, 3) + 1.2 * Math.pow(p - 1, 2);
    return Math.max(2, Math.min(full + 1, Math.round(2 + (full - 2) * back)));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    const sweep = f * 2 - 2;
    bars.forEach((b, i) => {
      const h = height(i, f);
      for (let j = 0; j < h; j++) {
        const y = 18 - j;
        for (let k = 0; k < 5; k++) {
          let c = k === 0 ? b.c[0] : k < 3 ? b.c[1] : b.c[2];
          if (j === h - 1) c = b.c[0];
          const d = b.x + k + j - sweep;
          if (f < 26 && (d === 0 || d === 1)) c = "#ffffff";
          px(b.x + k, y, c);
        }
      }
    });
    for (let x = 2; x <= 20; x++) {
      px(x, 19, "#c3cde8");
      px(x, 20, "#6c78a4");
    }
    flush();
    if (f >= 18 && f < 27) spark(20, 2, f >= 20 && f < 25);
    if (f >= 44 || f < 3) spark(12, 4, f >= 46 || f < 1);
    return canvas;
  };
})();
return ui_bar_chart_8bit;
},
function(){
const ui_shield_check_8bit = (() => {
  // 安全確認の盾　12fps・36コマ
  const S = 24, N = 36, K = "#10301f";
  const P = { L: "#b8f7a6", G: "#34c858", D: "#239c48", R: "#1c8040", W: "#ffffff", s: "#146a34" };
  const glow = { "#b8f7a6": "#ffffff", "#34c858": "#86ec8e", "#239c48": "#4fd66a", "#1c8040": "#34c858", "#146a34": "#239c48" };
  const shield = [
    ".......LLL.......",
    "....LLLLGLLLL....",
    "LLLLLGGGGGGDLLLLR",
    "LGGGGGGGGGGGGDDDR",
    "LGGGGGGGGGGGGDDDR",
    "LGGGGGGGGGGGWWDDR",
    "LGGGGGGGGGGWWWDDR",
    "LGGGGGGGGGWWWsDDR",
    "LGGWWGGGGWWWsDDDR",
    "LGGWWWGGWWWsGDDDR",
    "LGGsWWWWWWsGDDDDR",
    ".LGGsWWWWsGGDDDR.",
    ".LGGGsWWsGGDDDDR.",
    "..LGGGssGGDDDDR..",
    "..LLGGGGGDDDDRR..",
    "...LLGGGDDDDRR...",
    "....LLGGDDDRR....",
    "......LGDRR......",
    "........R........"
  ];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      const c = g[i] || ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S] ? K : "");
      if (!c) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  function spark(x, y, r) {
    ctx.fillStyle = "#ffb820";
    ctx.fillRect(x, y, 1, 1);
    if (r) {
      ctx.fillRect(x - 1, y, 3, 1);
      ctx.fillRect(x, y - 1, 1, 3);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    const band = ((f * 2 + 16) % 72) - 4;
    shield.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        let c = P[row[i]];
        const d = i + j - band;
        if (c && d >= 0 && d < 3) c = glow[c] || c;
        px(3 + i, 2 + j, c);
      }
    });
    flush();
    if (f >= 9 && f < 18) spark(20, 3, f >= 11 && f < 16);
    if (f >= 22 && f < 29) spark(3, 18, f >= 24 && f < 27);
    return canvas;
  };
})();
return ui_shield_check_8bit;
},
function(){
const gui_heart_half_8bit = (() => {
  // 半分ハート体力　12fps・32コマ
  const S = 24, N = 32, K = "#251728";
  const P = { R: "#ef2b3e", r: "#b9132f", H: "#ff8a94", W: "#ffffff", B: "#ff5560", g: "#5c5870", d: "#403c52", h: "#8b87a0" };
  const red = [
    "..RRR...",
    ".RHHRRR.",
    "RHWHRRRR",
    "RHHRRRRR",
    "RHRRRRRR",
    "RRRRRRRR",
    "rRRRRRRR",
    ".rRRRRRR",
    "..rRRRRR",
    "...rRRRR",
    "....rRRR",
    ".....rRR",
    "......rR",
    ".......r"
  ];
  const big = [
    "..RRRR...",
    ".RHHRRRR.",
    "RHWHRRRRR",
    "RHWRRRRRR",
    "RHHRRRRRR",
    "RHRRRRRRR",
    "RRRRRRRRR",
    "rRRRRRRRR",
    ".rRRRRRRR",
    "..rRRRRRR",
    "...rRRRRR",
    "....rRRRR",
    ".....rRRR",
    "......rRR",
    ".......rR",
    "........r"
  ];
  const gray = [
    "...ggg..",
    ".gghhgg.",
    "gggggggg",
    "gggggggg",
    "gggggggd",
    "ggggggdd",
    "gggggggd",
    "ggggggd.",
    "gggggd..",
    "ggggd...",
    "gggd....",
    "ggd.....",
    "gd......",
    "d......."
  ];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      const c = g[i] || ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S] ? K : "");
      if (!c) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  function dot(x, y, c) {
    ctx.fillStyle = c;
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    const beat = (f >= 4 && f < 7) || (f >= 10 && f < 13);
    const flash = f === 4 || f === 5 || f === 10 || f === 11;
    const map = beat ? big : red;
    const ox = beat ? 2 : 3, oy = beat ? 4 : 5;
    const glint = f - 16;
    map.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        let c = P[row[i]];
        if (c && flash && row[i] === "R") c = P.B;
        const d = i + j - glint;
        if (c && f >= 16 && (d === 0 || d === 1)) c = P.H;
        px(ox + i, oy + j, c);
      }
    });
    for (let j = 2; j < 14; j++) px(11, 5 + j, K);
    gray.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(12 + i, 5 + j, P[row[i]]);
    });
    flush();
    const wave = f >= 6 && f < 10 ? f - 6 : f >= 12 && f < 16 ? f - 12 : -1;
    if (wave >= 0 && wave < 3) {
      dot(3 - Math.min(wave, 2), 3 - Math.min(wave, 2), "#ff5a78");
      dot(6, 3 - wave, "#ff5a78");
      dot(3 - wave, 7, "#ff5a78");
    }
    if (f >= 24 && f < 29) {
      dot(19, 3, "#a9a4c4");
      if (f >= 25 && f < 28) {
        dot(18, 3, "#a9a4c4"); dot(20, 3, "#a9a4c4"); dot(19, 2, "#a9a4c4"); dot(19, 4, "#a9a4c4");
      }
    }
    return canvas;
  };
})();
return gui_heart_half_8bit;
},
function(){
const gui_star_three_8bit = (() => {
  // 三つ星クリア評価　12fps・48コマ
  const S = 24, N = 48, K = "#3a1c16";
  const P = { Y: "#ffd226", L: "#fff08a", W: "#ffffff", O: "#f29a12", D: "#c96a0a" };
  const lit = { Y: "#fff08a", L: "#ffffff", W: "#ffffff", O: "#ffd226", D: "#f29a12" };
  const main = [
    ".....L.....",
    "....LYO....",
    "....LYO....",
    "LLLLWYYOOOO",
    ".LYWYYYYOO.",
    "..LYYYYYO..",
    "..LYYYYYO..",
    ".LYYYOYYOO.",
    ".YYO...OOD.",
    ".O.......D."
  ];
  const side = [
    "...L...",
    "..LYO..",
    "LLWYOOO",
    ".LYYYO.",
    "..YYO..",
    ".YO.OD.",
    ".D...D."
  ];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function cut(x, y) {
    if (g[y * S + x]) g[y * S + x] = K;
  }
  function stamp(x, y, rows, bright) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] === ".") continue;
        cut(x + i - 1, y + j); cut(x + i + 1, y + j); cut(x + i, y + j - 1); cut(x + i, y + j + 1);
      }
    });
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, bright ? lit[row[i]] : P[row[i]]);
    });
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      const c = g[i] || ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S] ? K : "");
      if (!c) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  function spark(x, y, r) {
    ctx.fillStyle = "#f29a12";
    ctx.fillRect(x, y, 1, 1);
    if (r) {
      ctx.fillRect(x - 1, y, 3, 1);
      ctx.fillRect(x, y - 1, 1, 3);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    const hop = i => {
      const u = f - (4 + i * 9);
      return u >= 0 && u < 7 ? [1, 2, 2, 2, 1, 0, 0][u] : 0;
    };
    const bright = i => {
      const u = f - (4 + i * 9);
      return (u >= 1 && u < 5) || (f >= 36 && f < 39);
    };
    stamp(2, 12 - hop(0), side, bright(0));
    stamp(14, 12 - hop(2), side, bright(2));
    stamp(6, 4 - hop(1), main, bright(1));
    flush();
    [[3, 6], [19, 4], [11, 18]].forEach(([x, y], i) => {
      const u = f - (6 + i * 9);
      if (u >= 0 && u < 9) spark(x, y, u >= 2 && u < 7);
    });
    if (f >= 36 && f < 44) spark(19, 8, f >= 38 && f < 42);
    return canvas;
  };
})();
return gui_star_three_8bit;
},
function(){
const gui_coin_gold_spin_8bit = (() => {
  // 回転する金貨　12fps・24コマ
  const S = 24, N = 24, K = "#3a1c16";
  const star = [
    "....X....",
    "...XXX...",
    "...XXX...",
    "XXXXXXXXX",
    ".XXXXXXX.",
    "..XXXXX..",
    "..XXXXX..",
    ".XXX.XXX.",
    ".XX...XX."
  ];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      const c = g[i] || ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S] ? K : "");
      if (!c) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  function spark(x, y, r) {
    ctx.fillStyle = "#f29a12";
    ctx.fillRect(x, y, 1, 1);
    if (r) {
      ctx.fillRect(x - 1, y, 3, 1);
      ctx.fillRect(x, y - 1, 1, 3);
    }
  }
  function disc(cx, ax, paint) {
    for (let y = 2; y <= 20; y++) for (let x = 2; x <= 20; x++) {
      const u = (x - cx) / (ax + 0.25), v = (y - 11) / 9.3;
      const d = u * u + v * v;
      if (d <= 1) paint(x, y, u, v, d);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    const a = f * Math.PI * 2 / N;
    const co = Math.abs(Math.cos(a)), si = Math.sin(a);
    const thick = Math.round(3 * Math.abs(si));
    const ax = Math.max(1, Math.min(9 * co, (18 - thick) / 2));
    const dir = si >= 0 ? 1 : -1;
    const cx = 11 - dir * Math.floor(thick / 2);
    for (let t = thick; t > 0; t--) {
      disc(cx + dir * t, ax, (x, y) => px(x, y, y % 3 === 0 ? "#8a4a08" : "#c97a0c"));
    }
    disc(cx, ax, (x, y, u, v, d) => {
      let c = "#ec9c10";
      if (d > 0.66) c = u + v < -0.35 ? "#ffee80" : u + v > 0.45 ? "#f0a812" : "#ffd230";
      px(x, y, c);
    });
    const half = 4.5 * co;
    if (half >= 0.8) {
      const cells = [];
      for (let j = 0; j < 9; j++) {
        for (let x = Math.ceil(cx - half); x <= Math.floor(cx + half); x++) {
          if (star[j][Math.round(4 + (x - cx) / co)] === "X") cells.push([x, 7 + j]);
        }
      }
      for (const [x, y] of cells) {
        px(x - 1, y, "#a85a04"); px(x + 1, y, "#a85a04"); px(x, y - 1, "#a85a04"); px(x, y + 1, "#a85a04");
      }
      for (const [x, y] of cells) px(x, y, y < 11 ? "#fffbd0" : "#ffe860");
    }
    const band = (f % 12) * 4 - 8;
    disc(cx, ax, (x, y, u, v, d) => {
      const k = x + y - 8 - band;
      if (d > 0.5 && (k === 0 || k === 1) && co > 0.5) px(x, y, "#fffbe0");
    });
    flush();
    if (f < 4 || f >= 21) spark(19, 3, f < 2 || f >= 23);
    if (f >= 11 && f < 16) spark(3, 19, f >= 12 && f < 15);
    return canvas;
  };
})();
return gui_coin_gold_spin_8bit;
},
function(){
const gui_gem_diamond_ui_8bit = (() => {
  // 課金ダイヤ宝石　12fps・48コマ
  const S = 24, N = 48, K = "#14264e";
  const P = { W: "#ffffff", I: "#d4f7ff", L: "#96e6ff", C: "#49c4f5", B: "#2490e0", n: "#1a60b4" };
  const crown = [
    "....WWIIIIILLLL....",
    "...WWILWWWWILLCC...",
    "..WWILLWWWWIILCCC..",
    ".WIILLLIIIIIIICCBB.",
    "IIIIIIIIIIIIIIIILLL"
  ];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      const c = g[i] || ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S] ? K : "");
      if (!c) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  function spark(x, y, r, c) {
    ctx.fillStyle = c;
    ctx.fillRect(x, y, 1, 1);
    if (r) {
      ctx.fillRect(x - 1, y, 3, 1);
      ctx.fillRect(x, y - 1, 1, 3);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    const top = 5 + Math.round(Math.sin(f * Math.PI / 24) * 0.9);
    const band = (f % 24) * 2 - 6;
    const shine = (x, y, c) => {
      const d = x - 2 + (y - top) - band;
      return d === 0 || d === 1 ? "#ffffff" : c;
    };
    crown.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (P[row[i]]) px(2 + i, top + j, shine(2 + i, top + j, P[row[i]]));
      }
    });
    for (let r = 0; r < 9; r++) {
      const half = 8 - r, mid = Math.round(half * 0.45);
      for (let d = -half; d <= half; d++) {
        let c = d < -mid ? P.C : d < 0 ? P.I : d <= mid ? P.L : P.B;
        if (d === -mid && half > 1) c = P.B;
        if (d === half && half > 0) c = P.n;
        if (d === -half && half > 0) c = P.L;
        px(11 + d, top + 5 + r, shine(11 + d, top + 5 + r, c));
      }
    }
    if (f >= 12 && f < 20) {
      px(7, top + 1, "#ffffff"); px(6, top + 2, "#ffffff"); px(7, top + 2, "#ffffff");
      px(8, top + 2, "#ffffff"); px(7, top + 3, "#ffffff");
    }
    if (f >= 34 && f < 42) {
      px(14, top + 6, "#ffffff"); px(13, top + 7, "#ffffff"); px(13, top + 8, "#ffffff");
    }
    flush();
    [[3, 3, 0], [20, 4, 12], [19, 19, 24], [3, 18, 36]].forEach(([x, y, o], i) => {
      const u = (f - o + N) % N;
      if (u < 14) spark(x, y - (u > 8 ? 1 : 0), u >= 3 && u < 10, i % 2 ? "#ffb820" : "#2ba8f0");
    });
    return canvas;
  };
})();
return gui_gem_diamond_ui_8bit;
},
function(){
const gui_flag_checkpoint_8bit = (() => {
  // 中間地点の赤旗　12fps・24コマ
  const S = 24, N = 24, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      const c = g[i] || ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S] ? K : "");
      if (!c) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    const ph = f * Math.PI / 6;
    for (let i = 0; i < 14; i++) {
      const wave = Math.sin(i * 0.5 - ph) * Math.min(1.5, i / 6);
      const slope = Math.cos(i * 0.5 - ph);
      const y0 = Math.round(4 + i * 0.32 + wave);
      const y1 = Math.round(13 - i * 0.34 + wave);
      for (let y = y0; y <= y1; y++) {
        let c = slope > 0.45 && i > 1 ? "#c4152f" : slope < -0.45 ? "#ff5a5c" : "#ee2c3c";
        if (y === y0 && y1 > y0) c = "#ff8c80";
        if (y === y1 && y1 - y0 > 1) c = "#a60e2a";
        px(7 + i, y, c);
      }
    }
    const em = Math.round(Math.sin(3 * 0.5 - ph) * 0.5);
    art(8, 7 + em, [".Y.", "YWY", "Y.Y"], { Y: "#ffd230", W: "#fff6b0" });
    for (let y = 4; y <= 18; y++) {
      px(5, y, "#f4f8ff");
      px(6, y, "#8f9bbd");
    }
    art(4, 2, [".LY.", "LWYO", ".YO."], { L: "#ffee8a", W: "#ffffff", Y: "#ffc81e", O: "#d88408" });
    art(2, 19, [".hhhhhh.", "hmmmmmmd"], { h: "#b9bfd4", m: "#7f86a4", d: "#5b6080" });
    art(2, 17, ["G.", "gG"], { G: "#52c84a", g: "#2a8a38" });
    art(9, 18, [".G", "Gg"], { G: "#52c84a", g: "#2a8a38" });
    flush();
    ctx.fillStyle = "#7f93c8";
    [[0, 15], [12, 18]].forEach(([o, y]) => {
      const u = (f + o) % N;
      const x = 10 + Math.floor(u * 0.4);
      if (u < 20) ctx.fillRect(x, y, Math.min(3, 20 - x), 1);
    });
    if (f >= 10 && f < 15) {
      ctx.fillStyle = "#ffb820";
      ctx.fillRect(3, 6, 1, 1);
      if (f >= 11 && f < 14) { ctx.fillRect(2, 6, 3, 1); ctx.fillRect(3, 5, 1, 3); }
    }
    return canvas;
  };
})();
return gui_flag_checkpoint_8bit;
},
function(){
const gui_key_gold_ui_8bit = (() => {
  // 金の扉カギ印　12fps・36コマ
  const S = 24, N = 36, K = "#1c1a38";
  const P = { L: "#fff08a", Y: "#ffca20", O: "#d98508", W: "#ffffff" };
  const key = [
    "...........LY.",
    "..........LYO.",
    ".........LYO..",
    "........LYOYY.",
    ".......LYO.YY.",
    "......LYO.....",
    "..LLLLYOYY....",
    ".LYYYYO.YY....",
    "LY...YO.......",
    "LY...YO.......",
    "LY...YO.......",
    ".YYYYO........",
    "..OOO........."
  ];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function cut(x, y) {
    if (g[y * S + x]) g[y * S + x] = K;
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      const c = g[i] || ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S] ? K : "");
      if (!c) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    const turn = f * Math.PI * 2 / N;
    for (let y = 2; y <= 20; y++) for (let x = 2; x <= 20; x++) {
      const dx = x - 11, dy = y - 11, d = Math.hypot(dx, dy);
      if (d > 9.4) continue;
      let c;
      if (d > 7.9) {
        const near = Math.cos(Math.atan2(dy, dx) - turn);
        c = near > 0.9 ? "#ffffff" : dx + dy < -3 ? "#dfe8ff" : dx + dy > 4 ? "#6d7cb4" : "#a9b8e4";
      } else {
        c = d > 6.9 ? "#1a2254" : dx + dy < -2 ? "#34468e" : "#283474";
      }
      px(x, y, c);
    }
    [[11, 2], [20, 11], [11, 20], [2, 11]].forEach(([x, y]) => px(x, y, "#ffd23a"));
    const sx = Math.round(Math.sin(turn * 2) * 0.9);
    const sy = Math.round(Math.sin(turn * 2 + 1.6) * 0.6);
    const ox = 4 + sx, oy = 5 + sy;
    key.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (!P[row[i]]) continue;
        cut(ox + i - 1, oy + j); cut(ox + i + 1, oy + j); cut(ox + i, oy + j - 1); cut(ox + i, oy + j + 1);
      }
    });
    key.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        let c = P[row[i]];
        const d = i - j + 12 - (f - 8) * 2;
        if (c && (d === 0 || d === 1)) c = P.W;
        px(ox + i, oy + j, c);
      }
    });
    flush();
    if (f >= 18 && f < 30) {
      const x = ox + 12, y = oy - 1, r = f >= 21 && f < 27 ? 2 : 1;
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(x - r, y, r * 2 + 1, 1);
      ctx.fillRect(x, y - r, 1, r * 2 + 1);
      ctx.fillStyle = "#ffe258";
      ctx.fillRect(x, y, 1, 1);
    }
    return canvas;
  };
})();
return gui_key_gold_ui_8bit;
},
function(){
const gui_potion_slot_8bit = (() => {
  // 薬瓶スロット印　12fps・48コマ
  const S = 24, N = 48, K = "#171632";
  const P = { T: "#e0a35a", t: "#99602c", G: "#cfeaff", g: "#86aede", W: "#ffffff" };
  const flask = [
    "....TTTTt....",
    ".....TTt.....",
    "....GGGGg....",
    ".....GWg.....",
    "....GWGGg....",
    "...GWGGGGg...",
    "..GWGGGGGGg..",
    ".GWGGGGGGGGg.",
    ".GWGGGGGGGGg.",
    ".GGGGGGGGGGg.",
    "..GGGGGGGGg..",
    "...ggggggg..."
  ];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function cut(x, y) {
    if (g[y * S + x]) g[y * S + x] = K;
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      const c = g[i] || ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S] ? K : "");
      if (!c) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  // 枠を時計回りに走る光の位置
  function around(x, y) {
    if (y <= 3 && x < 19) return x - 2;
    if (x >= 19 && y < 19) return 17 + y - 2;
    if (y >= 19 && x > 3) return 34 + 20 - x;
    return 51 + 20 - y;
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    const head = (f * 68 / N + 4) % 68;
    const pulse = f % 24 >= 12 && f % 24 < 18;
    for (let y = 2; y <= 20; y++) for (let x = 2; x <= 20; x++) {
      const ex = Math.min(x - 2, 20 - x), ey = Math.min(y - 2, 20 - y);
      if (ex + ey < 2) continue;
      let c;
      if (ex < 2 || ey < 2) {
        const lag = (head - around(x, y) + 68) % 68;
        c = x + y < 20 ? "#a8c4ff" : x + y > 24 ? "#4456b4" : "#6e8ce8";
        if (pulse) c = x + y < 20 ? "#c6dcff" : x + y > 24 ? "#5a70d4" : "#88a8ff";
        if (lag < 7) c = lag < 3 ? "#ffffff" : "#d8ecff";
      } else {
        c = ex < 3 || ey < 3 ? "#161c46" : "#262e66";
      }
      px(x, y, c);
    }
    [[3, 3], [19, 3], [3, 19], [19, 19]].forEach(([x, y]) => px(x, y, "#ffd23a"));
    flask.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (!P[row[i]]) continue;
        const x = 5 + i, y = 6 + j;
        cut(x - 1, y); cut(x + 1, y); cut(x, y - 1); cut(x, y + 1);
      }
    });
    flask.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(5 + i, 6 + j, P[row[i]]);
    });
    const spans = [[6, 3, 9], [7, 2, 10], [8, 2, 10], [9, 2, 10], [10, 3, 9]];
    for (const [row, a, b] of spans) {
      for (let col = a; col <= b; col++) {
        const surf = Math.round(6.6 + Math.sin(col * 0.9 - f * Math.PI / 8) * 0.8);
        if (row < surf) continue;
        let c = col >= 8 || row === 10 ? "#b80f36" : "#f02a46";
        if (row === surf) c = "#ff8a96";
        px(5 + col, 6 + row, c);
      }
    }
    const b = f % 16;
    if (b < 9) px(10, 15 - Math.floor(b / 3), "#ffc4cc");
    const b2 = (f + 8) % 16;
    if (b2 < 9) px(13, 15 - Math.floor(b2 / 3), "#ffc4cc");
    px(7, 13, "#ffffff"); px(7, 14, "#ffffff");
    flush();
    return canvas;
  };
})();
return gui_potion_slot_8bit;
},
function(){
const gui_map_pin_quest_8bit = (() => {
  // クエスト目的旗　12fps・24コマ
  const S = 24, N = 24, K = "#33201c";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function cut(x, y) {
    if (g[y * S + x]) g[y * S + x] = K;
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      const c = g[i] || ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S] ? K : "");
      if (!c) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    const glow = f >= 6 && f < 15;
    const peak = f >= 8 && f < 13;
    for (let y = 5; y <= 20; y++) for (let x = 3; x <= 19; x++) {
      const dx = x - 11, dy = y - 13, d = Math.hypot(dx, dy);
      if (d > 7.7) continue;
      let c;
      if (d > 5.7) {
        c = dx + dy < -3 ? "#ffee80" : dx + dy > 4 ? "#d98a0a" : "#ffc422";
        if (glow) c = dx + dy < -3 ? "#fffbd0" : dx + dy > 4 ? "#f4a81a" : "#ffde50";
        if (peak && dx + dy < 0) c = "#ffffff";
      } else {
        c = dx + dy > 4 ? "#e4c182" : "#f8e2ae";
      }
      px(x, y, c);
    }
    [[7, 11], [8, 11], [7, 12], [8, 12], [6, 12], [14, 15], [15, 15], [14, 16], [13, 16]].forEach(([x, y]) => px(x, y, "#64c04c"));
    [[15, 11], [15, 12], [14, 10]].forEach(([x, y]) => px(x, y, "#52b4ee"));
    [[7, 16], [9, 17], [11, 16], [11, 14]].forEach(([x, y]) => px(x, y, "#a8702c"));

    const ph = f * Math.PI / 6;
    const cloth = [];
    for (let i = 0; i < 8; i++) {
      const off = Math.round(Math.sin(i * 0.9 - ph) * Math.min(1, i / 3));
      const h = i < 5 ? 6 - Math.floor(i / 2) : 8 - i;
      const y0 = 3 + Math.floor((i + 1) / 3) + off;
      const slope = Math.cos(i * 0.9 - ph);
      for (let j = 0; j < h; j++) {
        let c = slope > 0.5 && i > 1 ? "#c4152f" : slope < -0.5 ? "#ff6460" : "#ee2c3c";
        if (j === 0 && h > 1) c = "#ff948a";
        cloth.push([12 + i, y0 + j, c]);
      }
    }
    for (const [x, y] of cloth) { cut(x - 1, y); cut(x + 1, y); cut(x, y - 1); cut(x, y + 1); }
    for (const [x, y, c] of cloth) px(x, y, c);
    for (let y = 2; y <= 13; y++) px(11, y, y === 2 ? "#ffee80" : y < 6 ? "#dfe4f4" : "#6a4630");
    px(10, 13, "#9a5c20"); px(12, 13, "#9a5c20");
    flush();
    if (f >= 12 && f < 19) {
      const r = f - 12;
      ctx.fillStyle = "#f4a81a";
      const k = Math.min(2, Math.floor(r / 2));
      ctx.fillRect(3 - k, 7 - k, 1, 1);
      ctx.fillRect(4 - k, 8 - k, 1, 1);
      ctx.fillRect(19 + Math.min(k, 1), 18 + k, 1, 1);
    }
    return canvas;
  };
})();
return gui_map_pin_quest_8bit;
}
]);
