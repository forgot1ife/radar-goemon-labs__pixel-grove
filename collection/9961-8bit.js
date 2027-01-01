window.pixelBatch("9961-8bit",[
function(){
const sport_baseball_helmet_8bit = (() => {
  // 青い野球ヘルメット　12fps・36コマ
  const S = 24, N = 36;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = new Array(S * S);
  const PAL = { H: "#bfe6ff", L: "#45a4ff", B: "#1f62e0", D: "#17409f", V: "#0f2463" };
  const helmet = [
    "......LLLLL........",
    "....LLLLLLLBBB.....",
    "...LLHHLLLBBBBB....",
    "..LHHLLVVBBVVBBB...",
    ".LLHLLBBBBBBBBBBD..",
    ".LHLLBBBBBBBBBBBD..",
    "LLLLBBBBBBBBBBBBDD.",
    "LLBBBBBBBBBBBBBBDD.",
    "LBBBBBBBBBBBVVVVVV.",
    "BBBBBBBBBBBVLLLLLLL",
    "BBBLLLLBBBDVBBBBBBB",
    "DBLLVVLLBBD.DDDDDDD",
    "DBLVVVVLBD.........",
    ".DBLVVLBBD.........",
    "..DBBBBBD..........",
    "...DDDDD..........."
  ];

  function px(x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function stamp(x, y, rows, pal) {
    const cells = [];
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (pal[row[i]]) cells.push([x + i, y + j, pal[row[i]]]);
    });
    for (const [a, b] of cells) { px(a - 1, b, K); px(a + 1, b, K); px(a, b - 1, K); px(a, b + 1, K); }
    for (const [a, b, c] of cells) px(a, b, c);
  }

  function scene(f) {
    const bob = f >= 24 && f < 32 ? 1 : 0;
    const x = 2, y = 3 + bob;
    stamp(x, y, helmet, PAL);
    // 白い光沢が丸い面を滑る
    const sweep = f * 2 - 4;
    for (let j = 0; j < 8; j++) {
      for (let i = 0; i < helmet[j].length; i++) {
        const c = helmet[j][i];
        if (c !== "L" && c !== "B" && c !== "H") continue;
        const d = i + j - sweep;
        if (d === 0 || d === 1) px(x + i, y + j, "#ffffff");
        else if (d === 2 || d === -1) px(x + i, y + j, "#bfe6ff");
      }
    }
    px(x + 5, y + 2, "#ffffff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g.fill("");
    scene(f);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      ctx.fillStyle = g[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
    return canvas;
  };
})();
return sport_baseball_helmet_8bit;
},
function(){
const sport_soccer_shoes_8bit = (() => {
  // 青いサッカー靴　12fps・24コマ
  const S = 24, N = 24;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = new Array(S * S);
  const PAL = { G: "#a4f52c", g: "#52b81f", B: "#2672f0", b: "#16348c", V: "#17203e", W: "#ffffff", S: "#dbe4fb" };
  const shoe = [
    ".GGG...........",
    "GVVVGWW........",
    "BGGGGGWGWG.....",
    "BBBGGBBGGGGGG..",
    "BBBBBBGGGGGGGgg",
    "bbbbbbbbbbbbbbb",
    ".SS..SS...SS.SS"
  ];

  function px(x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function stamp(x, y, rows, pal) {
    const cells = [];
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (pal[row[i]]) cells.push([x + i, y + j, pal[row[i]]]);
    });
    for (const [a, b] of cells) { px(a - 1, b, K); px(a + 1, b, K); px(a, b - 1, K); px(a, b + 1, K); }
    for (const [a, b, c] of cells) px(a, b, c);
  }

  function scene(f) {
    // 左右の靴が交互にステップ
    const hopA = f < 12 ? Math.round(Math.sin(f / 12 * Math.PI) * 2) : 0;
    const hopB = f >= 12 ? Math.round(Math.sin((f - 12) / 12 * Math.PI) * 2) : 0;
    stamp(2, 4 - hopA, shoe, PAL);
    stamp(6, 14 - hopB, shoe, PAL);
    // 着地の土ぼこり
    if (f >= 12 && f < 16) {
      const d = f - 12;
      px(19 + (d >> 1), 10 - (d >> 1), "#8f9bc4");
      px(20, 8 - (d >> 1), "#b9c3e0");
    }
    if (f < 4) {
      px(3 - (f >> 1), 19 - (f >> 1), "#8f9bc4");
      px(3, 17 - (f >> 1), "#b9c3e0");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g.fill("");
    scene(f);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      ctx.fillStyle = g[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
    return canvas;
  };
})();
return sport_soccer_shoes_8bit;
},
function(){
const sport_badminton_birdie_8bit = (() => {
  // 白い羽根シャトル　12fps・36コマ
  const S = 24, N = 36;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = new Array(S * S);
  const PAL = { W: "#ffffff", s: "#aebde4", b: "#3f62c8", G: "#2fbe74", g: "#1c7e55", C: "#fff0d4", c: "#d3aa7e" };
  const bird = [
    "WWW...WWW...WWW",
    "WWWW.WWWWW.WWWW",
    "WWWWsWWWWWsWWWW",
    "sWWWsWWsWWsWWWs",
    ".WWWsWWsWWsWWW.",
    ".sWWWsWsWsWWWs.",
    "..bbbbbbbbbbb..",
    "..sWWsWsWsWWs..",
    "...WWsWsWsWW...",
    "...sWsWsWsWs...",
    "....GGGGGGg....",
    "...CCCCCCCCc...",
    "...CWCCCCCcc...",
    "...CCCCCCccc...",
    "....CCCCccc....",
    ".....ccccc....."
  ];

  function px(x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function paint(cells) {
    for (const [a, b] of cells) { px(a - 1, b, K); px(a + 1, b, K); px(a, b - 1, K); px(a, b + 1, K); }
    for (const [a, b, c] of cells) px(a, b, c);
  }

  function scene(f) {
    // 弧を描いてふわりと往復。羽根側が進行方向へ少し傾く
    const a = f / N * Math.PI * 2;
    const u = Math.sin(a);
    const x = 4 + Math.round(u);
    const y = 5 - Math.round(2 * (1 - u * u));
    const lean = Math.round(Math.cos(a) * 0.9);
    const cells = [];
    bird.forEach((row, j) => {
      const dx = j < 5 ? lean : 0;
      for (let i = 0; i < row.length; i++) if (PAL[row[i]]) cells.push([x + i + dx, y + j, PAL[row[i]]]);
    });
    paint(cells);
    // 風切りの線
    const q = f % 9;
    if (q < 5) {
      px(3, 15 + (q >> 1), "#7f97d6");
      px(3, 16 + (q >> 1), "#a9bbe8");
      px(19, 17 + (q >> 1), "#7f97d6");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g.fill("");
    scene(f);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      ctx.fillStyle = g[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
    return canvas;
  };
})();
return sport_badminton_birdie_8bit;
},
function(){
const sport_table_tennis_ball_8bit = (() => {
  // 卓球の白球と網　12fps・24コマ
  const S = 24, N = 24;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = new Array(S * S);
  const net = [
    "P......P",
    "PWWWWWWP",
    "PmWmWmWP",
    "PWWWWWWP",
    "P......P"
  ];
  const paddle = [
    "....LLLLLL.........",
    "..LLHHLLLLLL.......",
    ".LHHLLLLBBBBB......",
    "LLLLBBBBBBBBBB.....",
    "BBBBBBBBBBBBBB.....",
    "wDBBBBBBBBBBDw.....",
    ".wwDDDDDDDDwwww....",
    "...wwwwwwww..wwt...",
    "..............tTTt.",
    "...............tTTt",
    "................ttt"
  ];
  const ball = [".WWW.", "WWWWW", "WWWWs", "WWWss", ".sss."];
  const flat = [".WWWWW.", "WWWWWWs", "WWWWWss", ".sssss."];

  function px(x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function stamp(x, y, rows, pal) {
    const cells = [];
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (pal[row[i]]) cells.push([x + i, y + j, pal[row[i]]]);
    });
    for (const [a, b] of cells) { px(a - 1, b, K); px(a + 1, b, K); px(a, b - 1, K); px(a, b + 1, K); }
    for (const [a, b, c] of cells) px(a, b, c);
  }

  function scene(f) {
    stamp(13, 7, net, { P: "#3a8cf5", W: "#f4f6ff", m: "#6d6b93" });
    const q = (f + 6) % 12;
    const t = q / 12;
    const hit = q === 0;
    const pal = { L: "#48a8ff", B: "#2158cc", D: "#173a92", H: "#c4e8ff", w: "#eab066", t: "#96522a", T: "#c87e44" };
    stamp(2, 10 + (q < 2 ? 1 : 0), paddle, pal);
    const white = { W: "#ffffff", s: "#bcc6e6" };
    if (hit) {
      stamp(5, 9, flat, white);
      px(3, 8, "#ffb020"); px(2, 7, "#ffb020"); px(13, 9, "#ffb020"); px(12, 6, "#ffb020");
    } else {
      stamp(6, 8 - Math.round(20 * t * (1 - t)), ball, white);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g.fill("");
    scene(f);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      ctx.fillStyle = g[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
    return canvas;
  };
})();
return sport_table_tennis_ball_8bit;
},
function(){
const sport_basket_ring_8bit = (() => {
  // 赤いバスケリング　12fps・36コマ
  const S = 24, N = 36;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = new Array(S * S);
  const board = [
    "WWWWWWWWWWWWWWWWWWs",
    "WWWWWWWWWWWWWWWWWWs",
    "WWWWRRRRRRRRRRRWWWs",
    "WWWWRWWWWWWWWWRWWWs",
    "WWWWRWWWWWWWWWRWWWs",
    "WWWWRWWWWWWWWWRWWWs",
    "WWWWRWWWWWWWWWRWWWs",
    "WWWWRRRRRRRRRRRWWWs",
    "sssssssssssssssssss"
  ];
  const ring = [
    ".OOOOOOOOOOOOO.",
    "OOvvvvvvvvvvvOO",
    "oOOOOOOOOOOOOOo"
  ];

  function px(x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function paint(cells) {
    for (const [a, b] of cells) { px(a - 1, b, K); px(a + 1, b, K); px(a, b - 1, K); px(a, b + 1, K); }
    for (const [a, b, c] of cells) px(a, b, c);
  }
  function stamp(x, y, rows, pal) {
    const cells = [];
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (pal[row[i]]) cells.push([x + i, y + j, pal[row[i]]]);
    });
    paint(cells);
  }

  function scene(f) {
    stamp(2, 2, board, { W: "#eef3ff", s: "#a4b2da", R: "#e52d3c" });
    // 白いネットがシュッと揺れる
    const power = f < 4 ? f / 4 : Math.max(0, 1 - (f - 4) / 20);
    const cells = [];
    for (let j = 0; j < 7; j++) {
      const half = 6 - (j >> 1);
      const sway = Math.round(Math.sin(f * Math.PI / 4 - j * 0.6) * 2 * power * (j + 2) / 8);
      for (let r = -half; r <= half; r++) {
        const cord = (r + j + 40) % 4 === 0 || (r - j + 40) % 4 === 0 || Math.abs(r) === half;
        cells.push([11 + r + sway, 13 + j, cord ? "#ffffff" : "#77719c"]);
      }
    }
    paint(cells);
    stamp(4, 10, ring, { O: "#ff7c1c", o: "#c4460e", v: "#6b2430" });
    // リングのきらめき
    const gx = 5 + Math.round((f - 20) * 1.1);
    if (f >= 20 && gx <= 17) {
      px(gx, 12, "#ffffff");
      px(gx + 1, 12, "#ffd060");
      px(gx, 11, "#ffd060");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g.fill("");
    scene(f);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      ctx.fillStyle = g[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
    return canvas;
  };
})();
return sport_basket_ring_8bit;
},
function(){
const sport_running_medal_8bit = (() => {
  // 銀メダルと青リボン　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = new Array(S * S);
  const ribbon = [
    "BBWBB.....bbWbb",
    "BBWBB.....bbWbb",
    ".BBWBB...bbWbb.",
    "..BBWBB.bbWbb..",
    "..BBWBB.bbWbb..",
    "...BBWBBbWbb...",
    "....BBWBWbb....",
    ".....BBBbb....."
  ];
  const medal = [
    "...SSSSS...",
    ".SSWWSSSSd.",
    ".SWsssssSd.",
    "SWsssWsssSd",
    "SWssWWWssSd",
    "SSWWWWWWWSd",
    "SSssWWWssdd",
    "SSssWsWssdd",
    ".SsWsssWsd.",
    ".ddSSSSSdd.",
    "...ddddd..."
  ];

  function px(x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function paint(cells) {
    for (const [a, b] of cells) { px(a - 1, b, K); px(a + 1, b, K); px(a, b - 1, K); px(a, b + 1, K); }
    for (const [a, b, c] of cells) px(a, b, c);
  }

  function scene(f) {
    const s = Math.sin(f / N * Math.PI * 2);
    const band = { B: "#3480f5", b: "#1d4fbe", W: "#e4f3ff" };
    const cells = [];
    ribbon.forEach((row, j) => {
      const dx = Math.round(s * 2 * j / 7);
      for (let i = 0; i < row.length; i++) if (band[row[i]]) cells.push([4 + i + dx, 2 + j, band[row[i]]]);
    });
    paint(cells);
    const mx = 6 + Math.round(s * 2), my = 10;
    const silver = { S: "#d5dcef", W: "#ffffff", s: "#7f8bb4", d: "#5a638c" };
    const disc = [];
    medal.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (silver[row[i]]) disc.push([mx + i, my + j, silver[row[i]]]);
    });
    paint(disc);
    // 白い光が瞬く
    const q = f % 24;
    if (q >= 6 && q < 14) {
      const big = q >= 8 && q < 12;
      const x = f < 24 ? mx + 2 : mx + 8, y = f < 24 ? my + 3 : my + 7;
      px(x, y, "#ffffff"); px(x - 1, y, "#ffffff"); px(x + 1, y, "#ffffff");
      px(x, y - 1, "#ffffff"); px(x, y + 1, "#ffffff");
      if (big) { px(x - 2, y, "#ffffff"); px(x, y - 2, "#ffffff"); }
      const ox = f < 24 ? 19 : 3, oy = f < 24 ? 12 : 16;
      px(ox, oy, "#ffb81c");
      if (big) { px(ox - 1, oy, "#ffd860"); px(ox + 1, oy, "#ffd860"); px(ox, oy - 1, "#ffd860"); px(ox, oy + 1, "#ffd860"); }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g.fill("");
    scene(f);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      ctx.fillStyle = g[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
    return canvas;
  };
})();
return sport_running_medal_8bit;
},
function(){
const sport_water_bottle_sport_8bit = (() => {
  // スポーツスクイズ瓶　12fps・32コマ
  const S = 24, N = 32;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = new Array(S * S);
  const top = [
    "....WWs....",
    "....WWs....",
    "...WWWWs...",
    "..nnnnnnm.."
  ];
  const body = [
    "..LBBBBBD..",
    ".HLBBBBBBD.",
    "HLLBBBBBBBD",
    "HLLBBBBBBBD",
    ".DDDDDDDDD.",
    ".HLBBBBBBD.",
    ".DDDDDDDDD.",
    "HLLBBBBBBBD",
    "HWWWWWWWWWs",
    "HWBBWWWBBWs",
    "HLBBBBBBBBD",
    "HLBBBBBBBBD",
    ".DDDDDDDDD."
  ];
  const drop = [".A.", ".A.", "AWA", "AAA"];

  function px(x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function stamp(x, y, rows, pal) {
    const cells = [];
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (pal[row[i]]) cells.push([x + i, y + j, pal[row[i]]]);
    });
    for (const [a, b] of cells) { px(a - 1, b, K); px(a + 1, b, K); px(a, b - 1, K); px(a, b + 1, K); }
    for (const [a, b, c] of cells) px(a, b, c);
  }

  function scene(f) {
    const hop = f < 10 ? Math.round(Math.sin(f / 10 * Math.PI) * 2) : 0;
    const y = 4 - hop;
    stamp(6, y + 4, body, { H: "#b8ecff", L: "#52c6ff", B: "#1f8cf0", D: "#155cb4", W: "#ffffff", s: "#b3c0e4" });
    stamp(6, y, top, { W: "#ffffff", s: "#b3c0e4", n: "#3c58a8", m: "#27397a" });
    // 水滴がきらりと光る
    const water = { A: "#48b6ff", W: "#ffffff" };
    const a = f % 16, b = (f + 8) % 16;
    if (a < 12) stamp(2, 7 + (a >> 1), drop, water);
    if (b < 12) stamp(18, 5 + (b >> 1), drop, water);
    if (f >= 16 && f < 24) {
      const x = 8, sy = y + 7;
      px(x, sy, "#ffffff"); px(x - 1, sy, "#ffffff"); px(x + 1, sy, "#ffffff"); px(x, sy - 1, "#ffffff"); px(x, sy + 1, "#ffffff");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g.fill("");
    scene(f);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      ctx.fillStyle = g[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
    return canvas;
  };
})();
return sport_water_bottle_sport_8bit;
},
function(){
const sport_gym_barbell_8bit = (() => {
  // 黒いバーベル　12fps・36コマ
  const S = 24, N = 36;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = new Array(S * S);
  const PAL = { H: "#a9aed6", P: "#474a6e", p: "#30304c" };
  const small = ["HP", "HP", "HP", "HP", "HP", "HP", "HP", "Pp", "pp"];
  const big = ["HP", "HP", "HP", "HP", "HP", "HP", "HP", "HP", "HP", "HP", "HP", "Pp", "pp"];
  const shaft = ["WWWWWWWWWWWWWWWWWWW", "sssssssssssssssssss"];

  function px(x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function stamp(x, y, rows, pal) {
    const cells = [];
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (pal[row[i]]) cells.push([x + i, y + j, pal[row[i]]]);
    });
    for (const [a, b] of cells) { px(a - 1, b, K); px(a + 1, b, K); px(a, b - 1, K); px(a, b + 1, K); }
    for (const [a, b, c] of cells) px(a, b, c);
  }

  function ease(t) {
    t = Math.max(0, Math.min(1, t));
    return t * t * (3 - 2 * t);
  }

  function scene(f) {
    const lift = ease((f - 5) / 9) - ease((f - 23) / 9);
    const tremble = f >= 16 && f < 22 && f % 4 < 2 ? 1 : 0;
    const cy = 14 - Math.round(lift * 6) + tremble;
    stamp(2, cy, shaft, { W: "#d4daf0", s: "#727ba6" });
    stamp(3, cy - 4, small, PAL);
    stamp(18, cy - 4, small, PAL);
    stamp(6, cy - 6, big, PAL);
    stamp(15, cy - 6, big, PAL);
    for (let j = -1; j < 3; j++) { px(9, cy + j, "#c3cbe6"); px(13, cy + j, "#8b93b8"); }
    // 持ち上げる勢いの線と、挙げきった輝き
    if (f >= 7 && f < 14) {
      for (const x of [10, 13]) { px(x, cy + 5, "#8f9bc4"); px(x, cy + 6, "#b4bfde"); }
    }
    if (f >= 15 && f < 23) {
      const r = f >= 17 && f < 21;
      px(11, 15, "#ffb81c");
      px(10, 15, "#ffd860"); px(12, 15, "#ffd860"); px(11, 14, "#ffd860"); px(11, 16, "#ffd860");
      if (r) { px(11, 13, "#ffd860"); px(11, 17, "#ffd860"); px(9, 15, "#ffd860"); px(13, 15, "#ffd860"); }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g.fill("");
    scene(f);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      ctx.fillStyle = g[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
    return canvas;
  };
})();
return sport_gym_barbell_8bit;
},
function(){
const toy_plush_panda_8bit = (() => {
  // パンダぬいぐるみ　12fps・36コマ
  const S = 24, N = 36;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = new Array(S * S);
  const PAL = { W: "#ffffff", s: "#c9d1ee", B: "#463e62", h: "#766b9c", N: "#251728", P: "#ff9db6", R: "#ee2f4a", r: "#a81638" };
  const head = [
    ".BB.........BB.",
    "BhBB.WWWWW.BhBB",
    "BBBWWWWWWWWWBBB",
    ".BWWWWWWWWWWWB.",
    ".WWBBWWWWWBBWW.",
    "WWBBBBWWWBBBBWW",
    "WWBWBBWWWBBWBWs",
    "WWBBBWWNWWBBBWs",
    ".WPPWWNWNWWPPs.",
    "..sWWWWWWWWWs.."
  ];
  const body = [
    "BWRRRRrRRRRWB",
    "BBWRRrRrRRWBB",
    ".BWrWWWWWrWB.",
    ".WWWWWWWWWWs.",
    "BBBBWWWWWBBBB",
    "BPPBBsssBBPPB",
    ".BBB.....BBB."
  ];
  const armUpL = ["BB.", "BBB", ".BB"], armDownL = [".BB", "BBB", "BB."];
  const armUpR = [".BB", "BBB", "BB."], armDownR = ["BB.", "BBB", ".BB"];

  function px(x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function paint(cells) {
    for (const [a, b] of cells) { px(a - 1, b, K); px(a + 1, b, K); px(a, b - 1, K); px(a, b + 1, K); }
    for (const [a, b, c] of cells) px(a, b, c);
  }
  function stamp(x, y, rows, pal) {
    const cells = [];
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (pal[row[i]]) cells.push([x + i, y + j, pal[row[i]]]);
    });
    paint(cells);
  }

  function scene(f) {
    const tilt = Math.round(Math.sin(f / N * Math.PI * 2) * 1.2);
    const wave = Math.sin(f / 12 * Math.PI * 2);
    stamp(5, 13, body, PAL);
    // 両手を交互に小さく振る
    const upL = wave > 0.3, upR = wave < -0.3;
    stamp(2, upL ? 12 : 14, upL ? armUpL : armDownL, PAL);
    stamp(18, upR ? 12 : 14, upR ? armUpR : armDownR, PAL);
    // 丸い頭を可愛く傾げる
    const t = Math.max(-1, Math.min(1, tilt));
    const cells = [];
    head.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (!PAL[row[i]]) continue;
        const dy = t === 0 ? 0 : i < 5 ? -t : i > 9 ? t : 0;
        const dx = j < 5 ? t : 0;
        cells.push([4 + i + dx, 3 + j + dy, PAL[row[i]]]);
      }
    });
    paint(cells);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g.fill("");
    scene(f);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      ctx.fillStyle = g[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
    return canvas;
  };
})();
return toy_plush_panda_8bit;
},
function(){
const toy_plush_penguin_8bit = (() => {
  // ペンギンぬいぐるみ　12fps・32コマ
  const S = 24, N = 32;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = new Array(S * S);
  const PAL = {
    H: "#dcf4ff", L: "#86ccff", l: "#509ae0", W: "#ffffff", s: "#cbdaf6", E: "#251728",
    P: "#ffa4bd", O: "#ff9a24", o: "#d46410", Y: "#ffd634", y: "#dc9a10"
  };
  const body = [
    ".....LLLLL.....",
    "...LLHHLLLLL...",
    "..LHHLLLLLLLl..",
    "..LHLWWLWWLLl..",
    ".LLLWWWWWWWLLl.",
    ".LLWWEWWWEWWLl.",
    ".LLWPWOOOWPWLl.",
    ".LLLWWWoWWWLll.",
    "..YYYYYYYYYYy..",
    "..yyyyyyyYYyy..",
    ".LLWWWWWWYYWLl.",
    ".LWWWWWWWYYWWl.",
    ".LWWWWWWWyyWWl.",
    "..LWWWWWWWWsl..",
    "...llsssssll...",
    "...OOo...OOo..."
  ];
  const wings = [
    [["..L", ".LL", "LLl", "Ll."], ["L..", "LL.", "lLL", ".lL"]],
    [["...", "LLL", "Lll", "..."], ["...", "LLL", "llL", "..."]],
    [["Ll.", "LLl", ".LL", "..l"], [".lL", "lLL", "LL.", "l.."]]
  ];

  function px(x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function stamp(x, y, rows, pal) {
    const cells = [];
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (pal[row[i]]) cells.push([x + i, y + j, pal[row[i]]]);
    });
    for (const [a, b] of cells) { px(a - 1, b, K); px(a + 1, b, K); px(a, b - 1, K); px(a, b + 1, K); }
    for (const [a, b, c] of cells) px(a, b, c);
  }

  function scene(f) {
    const hop = Math.round(Math.abs(Math.sin(f / 16 * Math.PI)) * 2);
    const y = 4 - hop;
    stamp(4, y, body, PAL);
    // 小さな翼をぱたぱた
    const pose = [1, 0, 1, 2][(f >> 1) % 4];
    const wy = y + [8, 9, 10][pose];
    stamp(2, wy, wings[pose][0], PAL);
    stamp(18, wy, wings[pose][1], PAL);
    if (f % 32 >= 27 && f % 32 < 29) {
      px(9, y + 5, PAL.W); px(13, y + 5, PAL.W);
      px(8, y + 5, PAL.E); px(9, y + 5, PAL.E); px(13, y + 5, PAL.E); px(14, y + 5, PAL.E);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g.fill("");
    scene(f);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      ctx.fillStyle = g[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
    return canvas;
  };
})();
return toy_plush_penguin_8bit;
}
]);
