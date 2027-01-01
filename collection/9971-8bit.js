window.pixelBatch("9971-8bit",[
function(){
const toy_building_castle_8bit = (() => {
  // 積み木のお城　12fps・36コマ
  const S = 24, N = 36;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = new Array(S * S);
  const PAL = {
    R: "#ee3a40", r: "#ac1e34", p: "#ff8a80", B: "#2f7cf0", b: "#1a4cae", c: "#8cc4ff",
    Y: "#ffd230", y: "#d98e10", W: "#fff4dc", w: "#d8b88c", D: "#5a3450"
  };
  const roof = [
    "....pR....",
    "...pRRr...",
    "..pRRRRr..",
    ".pRRRRRRr.",
    "pRRRRRRRrr"
  ];
  const cone = ["..c..", ".cBb.", ".cBb.", "cBBBb"];
  const post = ["YYYYy", "YWWYy", "YYYYy", "YYYYy", "yyyyy"];
  const keep = ["WWWWWWWw", "WWcccWWw", "WWcBbWWw", "WWcbbWWw", "wwwwwwww"];
  const left = ["pRRRr", "RRRRr", "RRRRr", "RRRRr", "RRRRr", "rrrrr"];
  const right = ["cBBBb", "BBBBb", "BBBBb", "BBBBb", "BBBBb", "bbbbb"];
  const gate = ["WWWWWWWw", "WWwwwwWw", "WwDDDDwW", "WDDDDDDw", "WDDDDDDw", "wDDDDDDw"];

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
    stamp(3, 15, left, PAL);
    stamp(16, 15, right, PAL);
    stamp(8, 15, gate, PAL);
    stamp(3, 10, post, PAL);
    stamp(16, 10, post, PAL);
    stamp(8, 10, keep, PAL);
    stamp(3, 6, cone, PAL);
    stamp(16, 6, cone, PAL);
    // 一番上の赤い屋根がぽんと弾む
    const hop = f < 12 ? Math.round(Math.sin(f / 12 * Math.PI) * 3) : f >= 14 && f < 18 ? 1 : 0;
    stamp(7, 5 - hop, roof, PAL);
    if (f >= 12 && f < 15) {
      px(5, 4, "#ffb020"); px(4, 3, "#ffb020"); px(18, 4, "#ffb020"); px(19, 3, "#ffb020");
    }
    if (f >= 22 && f < 30) {
      const x = 5 + (f >= 26 ? 13 : 0);
      px(x, 12, "#ffffff"); px(x - 1, 12, "#fff0a0"); px(x + 1, 12, "#fff0a0"); px(x, 11, "#fff0a0"); px(x, 13, "#fff0a0");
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
return toy_building_castle_8bit;
},
function(){
const toy_wooden_plane_8bit = (() => {
  // 木のおもちゃ飛行機　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = new Array(S * S);
  const PAL = { H: "#ffd890", W: "#e6a752", w: "#ac6a30", R: "#f03b3e", r: "#a81c30", p: "#ff8a7c", Y: "#ffe0a0" };
  const tail = [
    "pR...",
    "RRr..",
    "HWWw.",
    "HWWWw"
  ];
  const fuselage = [
    "HHHHHHHHHHHHHH.",
    "WWWWWWWWWWWWWWR",
    "WWWWwWWWWwWWWWR",
    ".wwWWWWWWWWWwwr",
    "...wwwwwwwwww.."
  ];
  const pilot = [".pR.", "RRRr", "HYYw", ".Yw."];
  const topWing = ["HHHHHHHHHHH", "WWWWWWWWWWw"];
  const lowWing = ["HHHHHHHH", "wwwwwwww"];
  const wheel = [".RR.", "RYYr", "RYwr", ".rr."];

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
    const b = f % 24 >= 12 ? 1 : 0;
    stamp(9, 7 + b, ["w.....w", "w.....w", "w.....w", "w.....w"], PAL);
    stamp(2, 8 + b, tail, PAL);
    stamp(9, 8 + b, pilot, PAL);
    stamp(7, 5 + b, topWing, PAL);
    stamp(3, 12 + b, fuselage, PAL);
    stamp(8, 14 + b, lowWing, PAL);
    stamp(6, 17 + b, wheel, PAL);
    stamp(13, 17 + b, wheel, PAL);
    // 赤いプロペラが勢いよく回る
    const p = f % 4;
    const blade = [
      [".p", "pR", "RR", "RR", "Rr", "R.", "R.", "R.", "R.", "RR", "Rr", "rr", "rr", ".r"],
      [".p", "pR", "RR", "R.", "R.", "R.", "RR", "Rr", "rr", ".r"],
      ["pR", "R.", "R.", "rr"],
      [".p", "pR", "RR", "R.", "R.", "R.", "RR", "Rr", "rr", ".r"]
    ][p];
    const cy = 13 + b;
    stamp(19, cy - blade.length / 2, blade, PAL);
    stamp(19, cy - 1, ["YY", "Yw"], PAL);
    if (p === 2) {
      px(19, cy - 7, "#ff9c90"); px(20, cy - 5, "#ff9c90"); px(19, cy + 4, "#ff9c90"); px(20, cy + 6, "#ff9c90");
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
return toy_wooden_plane_8bit;
},
function(){
const toy_toy_boat_bath_8bit = (() => {
  // お風呂の赤い船　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = new Array(S * S);
  const PAL = {
    R: "#ef3440", r: "#a81a32", p: "#ff8a86", W: "#ffffff", s: "#c3cfee",
    Y: "#ffd42c", y: "#e09410", B: "#2a7ee8", C: "#a8e4ff"
  };
  const chimney = ["RRRr", "YYYy", "YYYy", "YYYy", "YYYy"];
  const cabin = [
    "pRRRRRRRRRRRRr",
    "WWWWWWWWWWWWWs",
    "WCBWWWCBWWCBWs",
    "WBBWWWBBWWBBWs",
    "WWWWWWWWWWWWss"
  ];
  const hull = [
    "YYYYYYYYYYYYYYYYYYy",
    "RppRRRRRRRRRRRRRRRr",
    "RRRRRRRRRRRRRRRRRrr",
    ".WWWWWWWWWWWWWWWWs.",
    "..rRRRRRRRRRRRRrr..",
    "...rrrrrrrrrrrrr..."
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

  function bubble(x, q) {
    if (q < 14) {
      stamp(x, 10 - (q >> 2), [".W.", "W.W", ".W."], PAL);
      px(x + 1, 11 - (q >> 2), "#c8ecff");
    } else if (q < 18) {
      const y = 8, d = q < 16 ? 1 : 2;
      for (const [i, j] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) px(x + 1 + i * d, y + j * d, "#3aa4f0");
    }
  }

  function scene(f) {
    const bob = Math.round((1 - Math.cos(f / 24 * Math.PI * 2)) / 2);
    stamp(10, 3 + bob, chimney, PAL);
    stamp(5, 8 + bob, cabin, PAL);
    stamp(2, 13 + bob, hull, PAL);
    // 青いさざ波
    const cells = [];
    const shift = f >> 1;
    for (let x = 2; x <= 20; x++) {
      const phase = (x + shift) % 6;
      if (phase < 3) cells.push([x, 18, phase === 1 ? "#ffffff" : "#8adcff"]);
      cells.push([x, 19, phase < 3 ? "#54c0ff" : "#8adcff"]);
      if (x > 2 && x < 20) cells.push([x, 20, phase < 2 ? "#54c0ff" : "#2684e0"]);
    }
    paint(cells);
    bubble(2, f % 24);
    bubble(18, (f + 12) % 24);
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
return toy_toy_boat_bath_8bit;
},
function(){
const toy_origami_boat_8bit = (() => {
  // 青い折り紙の船　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = new Array(S * S);
  const PAL = { H: "#c2ecff", L: "#5cbcff", B: "#2a74e8", D: "#1c4cb4" };
  const boat = [
    ".........H.........",
    "........HLD........",
    "........HLD........",
    ".......HLLDD.......",
    "......HLLLDDD......",
    "H....HLLLLDDDD....B",
    "HL..HLLLLLDDDDD..BB",
    "HLLHLLLLLLDDDDDDBBB",
    ".HHHHHHHHHHHHHHHHB.",
    "..BBBBBBBBLBBBBBD..",
    "...BBBBBBLDBBBBD...",
    "....DDDDDDDDDDD...."
  ];

  function px(x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function paint(cells) {
    for (const [a, b] of cells) { px(a - 1, b, K); px(a + 1, b, K); px(a, b - 1, K); px(a, b + 1, K); }
    for (const [a, b, c] of cells) px(a, b, c);
  }

  function scene(f) {
    // 小さな波の上でゆらゆら
    const tilt = Math.sin(f / 24 * Math.PI * 2);
    const bob = Math.round((1 - Math.cos(f / 24 * Math.PI * 2)) / 2);
    const cells = [];
    boat.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (!PAL[row[i]]) continue;
        const dy = Math.round(tilt * (i - 9) / 9 * 1.3);
        cells.push([2 + i, 4 + j + bob + dy, PAL[row[i]]]);
      }
    });
    paint(cells);
    const water = [];
    const shift = f >> 2;
    for (let x = 2; x <= 20; x++) {
      const p = (x + shift) % 6;
      water.push([x, p < 3 ? 18 : 19, p === 1 ? "#ffffff" : "#7ad4ff"]);
      water.push([x, p < 3 ? 19 : 20, "#2c9aea"]);
    }
    paint(water);
    if (f % 24 >= 8 && f % 24 < 14) {
      const x = f < 24 ? 4 : 19, y = f < 24 ? 5 : 6;
      px(x, y, "#3aa4f0"); px(x - 1, y, "#8ad0ff"); px(x + 1, y, "#8ad0ff"); px(x, y - 1, "#8ad0ff"); px(x, y + 1, "#8ad0ff");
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
return toy_origami_boat_8bit;
},
function(){
const toy_rattle_baby_8bit = (() => {
  // 赤ちゃんガラガラ　12fps・24コマ
  const S = 24, N = 24;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = new Array(S * S);
  const PAL = { P: "#ff86b4", p: "#d4508a", h: "#ffc4da", W: "#fffdf4", Y: "#ffda3c", y: "#dc9c14" };
  const rattle = [
    "....hPPPP....",
    "..hhPPPPPPp..",
    ".hPPWWWWWPPp.",
    ".hPWWWWWWWPp.",
    "hPWWWWWWWWWPp",
    "PPWWWWWWWWWPp",
    "PPWWWWWWWWWpp",
    ".PPWWWWWWWPp.",
    ".PPPWWWWWppp.",
    "..PPPPPpppp..",
    "....ppppp....",
    "....YYYYy....",
    ".....hPp.....",
    ".....hPp.....",
    "....YYYYy....",
    "...YY...Yy...",
    "...YY...Yy...",
    "....YYyyy...."
  ];

  function px(x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function paint(cells) {
    for (const [a, b] of cells) { px(a - 1, b, K); px(a + 1, b, K); px(a, b - 1, K); px(a, b + 1, K); }
    for (const [a, b, c] of cells) px(a, b, c);
  }

  function scene(f) {
    const sway = f < 18 ? Math.sin(f / 12 * Math.PI * 2) : 0;
    const lean = j => Math.round(sway * 3 * (17 - j) / 17);
    const cells = [];
    rattle.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (PAL[row[i]]) cells.push([5 + i + lean(j), 3 + j, PAL[row[i]]]);
    });
    paint(cells);
    // 中の色玉がころころ跳ねる
    const k = sway > 0.4 ? 1 : sway < -0.4 ? -1 : 0;
    const hop = f >= 18 ? (f % 6 < 3 ? 1 : 0) : 0;
    const ball = (i, j, c, d) => {
      const x = 5 + i + k + lean(j), y = 3 + j;
      px(x, y, c); px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, d);
    };
    ball(3, 5 - hop, "#ee3054", "#a81438");
    ball(7, 5 + (k === 0 ? 1 : 0), "#3a88ff", "#1c4cc0");
    ball(5, 3 + (k !== 0 ? 1 : hop), "#30c46a", "#168044");
    // 小さな音光
    if (Math.abs(sway) > 0.4) {
      const x = sway > 0 ? 3 : 20, d = sway > 0 ? -1 : 1;
      px(x, 5, "#ff9420"); px(x + d, 4, "#ff9420");
      px(x, 8, "#ffb840"); px(x + d, 8, "#ffb840");
      px(x, 11, "#ff9420"); px(x + d, 12, "#ff9420");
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
return toy_rattle_baby_8bit;
},
function(){
const toy_slingshot_wood_8bit = (() => {
  // 木のY字パチンコ　12fps・36コマ
  const S = 24, N = 36;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = new Array(S * S);
  const PAL = { H: "#ffd288", W: "#d8903e", w: "#96551f", G: "#7a4a6a", e: "#54304c", S: "#d6dcee", s: "#7d86a8", M: "#a8602c", m: "#6e3418" };
  const frame3 = [
    "HWw..........HWw",
    "HWw..........HWw",
    "HWWw........HWWw",
    ".HWw........HWw.",
    ".HWWw......HWWw.",
    "..HWWw....HWWw..",
    "...HWWw..HWWw...",
    "....HWWWWWWw....",
    ".....HWWWWw.....",
    "......HWWw......",
    "......HWWw......",
    "......GGGe......",
    "......eeee......",
    "......GGGe......",
    "......eeee......",
    ".....HHWWww....."
  ];
  const stone = [".SS.", "SSSs", ".ss."];
  const pouch = ["MMMMMM", ".mmmm."];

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

  // ゴムが引かれる深さ（ぐっと引いて、はじけて戻る）
  function depth(f) {
    if (f < 5) return 5;
    if (f < 17) return 5 + Math.round((f - 4) / 12 * 7);
    if (f < 24) return 12;
    return [4, 4, 5, 7, 6, 5, 4, 5, 6, 5, 5, 5][f - 24];
  }

  function scene(f) {
    stamp(4, 5, frame3, PAL);
    const shake = f >= 18 && f < 24 && f % 2 ? 1 : 0;
    const y = depth(f) + shake;
    const cells = [];
    for (const [from, to] of [[6, 9], [17, 14]]) {
      for (let i = 0; i <= 12; i++) {
        const t = i / 12;
        const x = Math.round(from + (to - from) * t);
        const yy = Math.round(6 + (y + 1 - 6) * t);
        cells.push([x, yy, "#f4414a"], [x, yy + 1, "#b81c30"]);
      }
    }
    paint(cells);
    stamp(10, y - 2, stone, PAL);
    stamp(9, y + 1, pouch, PAL);
    // ゴムの結び目
    stamp(4, 6, ["RRr"], { R: "#f4414a", r: "#b81c30" });
    stamp(17, 6, ["RRr"], { R: "#f4414a", r: "#b81c30" });
    if (f >= 24 && f < 28) {
      px(9, 2, "#ffb020"); px(8, 1, "#ffb020"); px(14, 2, "#ffb020"); px(15, 1, "#ffb020"); px(11, 1, "#ffd860");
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
return toy_slingshot_wood_8bit;
},
function(){
const play_chess_king_b_8bit = (() => {
  // 黒いキング駒　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = new Array(S * S);
  const PAL = { H: "#bdb6ea", L: "#766ca4", B: "#463d66", D: "#2f2848", X: "#eeeaff", x: "#aaa0dc" };
  const king = [
    "......Xx......",
    "......Xx......",
    "...XXXXXxxx...",
    "......Xx......",
    "......Xx......",
    "....HLBBBD....",
    ".HLLBBBBBBBBD.",
    ".HLBBBBBBBBBD.",
    "..HLBBBBBBBD..",
    "...DDDDDDDD...",
    "..HHLLLBBBBD..",
    "....HLBBBD....",
    "....HLBBBD....",
    "...HLBBBBBD...",
    "..HLBBBBBBBD..",
    ".HLLLBBBBBBBD.",
    ".DDDDDDDDDDDD.",
    "HHLLBBBBBBBBBD",
    "LBBBBBBBBBBBBD"
  ];

  function px(x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function paint(cells) {
    for (const [a, b] of cells) { px(a - 1, b, K); px(a + 1, b, K); px(a, b - 1, K); px(a, b + 1, K); }
    for (const [a, b, c] of cells) px(a, b, c);
  }

  function scene(f) {
    // 堂々と揺れ、白い光沢が上から下へ走る
    const s = Math.sin(f / N * Math.PI * 2);
    const sweep = f - 4;
    const cells = [];
    king.forEach((row, j) => {
      const dx = Math.round(s * 1.5 * (18 - j) / 18);
      for (let i = 0; i < row.length; i++) {
        if (!PAL[row[i]]) continue;
        let c = PAL[row[i]];
        const d = j + Math.floor(i / 2) - sweep;
        if (d === 0) c = "#ffffff";
        else if (d === 1) c = "#bdb6ea";
        cells.push([5 + i + dx, 2 + j, c]);
      }
    });
    paint(cells);
    if (f >= 26 && f < 36) {
      const x = 18, y = 5;
      px(x, y, "#ffb81c");
      px(x - 1, y, "#ffd860"); px(x + 1, y, "#ffd860"); px(x, y - 1, "#ffd860"); px(x, y + 1, "#ffd860");
      if (f >= 29 && f < 33) { px(x, y - 2, "#ffd860"); px(x, y + 2, "#ffd860"); px(x + 2, y, "#ffd860"); }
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
return play_chess_king_b_8bit;
},
function(){
const play_card_diamond_ace_8bit = (() => {
  // ダイヤのカード　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = new Array(S * S);
  const PAL = { W: "#ffffff", s: "#bcc7ea", R: "#e81f3e", r: "#a40e30", p: "#ff7686" };
  const card = [
    ".WWWWWWWWWWWs.",
    "WWRWWWWWWWWWWs",
    "WRRrWWWWWWWWWs",
    "WWrWWWWWWWWWWs",
    "WWWWWWWWWWWWWs",
    "WWWWWWpRWWWWWs",
    "WWWWWpRRrWWWWs",
    "WWWWpRRRRrWWWs",
    "WWWpRRRRRRrWWs",
    "WWpRRRRRRRRrWs",
    "WWWRRRRRRRrWWs",
    "WWWWRRRRRrWWWs",
    "WWWWWRRRrWWWWs",
    "WWWWWWRrWWWWWs",
    "WWWWWWWWWWWWWs",
    "WWWWWWWWWWWRWs",
    "WWWWWWWWWWRRrs",
    "WWWWWWWWWWWrWs",
    ".ssssssssssss."
  ];

  function px(x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function paint(cells) {
    for (const [a, b] of cells) { px(a - 1, b, K); px(a + 1, b, K); px(a, b - 1, K); px(a, b + 1, K); }
    for (const [a, b, c] of cells) px(a, b, c);
  }

  function scene(f) {
    const s = Math.sin(f / 24 * Math.PI * 2);
    const sweep = f % 24 + 5;
    const cells = [];
    card.forEach((row, j) => {
      const dx = Math.round(s * 1.6 * (9 - j) / 9);
      for (let i = 0; i < row.length; i++) {
        if (!PAL[row[i]]) continue;
        let c = PAL[row[i]];
        // 赤いダイヤの上を光が走る
        if (j >= 5 && j <= 13 && (row[i] === "R" || row[i] === "r" || row[i] === "p")) {
          const d = i + j - sweep - 6;
          if (d === 0) c = "#ffffff";
          else if (d === 1) c = "#ffb4bc";
        }
        cells.push([5 + i + dx, 2 + j, c]);
      }
    });
    paint(cells);
    if (f % 24 >= 16) {
      const x = f < 24 ? 20 : 3, y = f < 24 ? 5 : 17;
      px(x, y, "#ffb81c");
      if (f % 24 >= 18 && f % 24 < 22) { px(x - 1, y, "#ffd860"); px(x + 1, y, "#ffd860"); px(x, y - 1, "#ffd860"); px(x, y + 1, "#ffd860"); }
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
return play_card_diamond_ace_8bit;
},
function(){
const play_card_club_ace_8bit = (() => {
  // クラブのカード　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = new Array(S * S);
  const PAL = { W: "#ffffff", s: "#bcc7ea", C: "#2c2444", c: "#150f26", h: "#6a5e96" };
  const card = [
    ".WWWWWWWWWWWs.",
    "WWCWWWWWWWWWWs",
    "WCCCWWWWWWWWWs",
    "WWCWWWWWWWWWWs",
    "WWWWWhCCCWWWWs",
    "WWWWhhCCCcWWWs",
    "WWWWCCCCCcWWWs",
    "WWWWWCCCcWWWWs",
    "WWhCWWCCWWCCWs",
    "WhCCCCCCCCCCcs",
    "WCCCCCCCCCCCcs",
    "WWCCWWCcWWCcWs",
    "WWWWWWCcWWWWWs",
    "WWWWCCCCccWWWs",
    "WWWWWWWWWWWWWs",
    "WWWWWWWWWWWCWs",
    "WWWWWWWWWWCCCs",
    "WWWWWWWWWWWCWs",
    ".ssssssssssss."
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
    const sweep = (f % 24) + 4;
    const cells = [];
    card.forEach((row, j) => {
      const dx = Math.round(s * 1.6 * (9 - j) / 9);
      for (let i = 0; i < row.length; i++) {
        if (!PAL[row[i]]) continue;
        let c = PAL[row[i]];
        // 黒いマークが艶めく
        if (j >= 4 && j <= 13 && (row[i] === "C" || row[i] === "c" || row[i] === "h")) {
          const d = i + j - sweep - 4;
          if (d === 0) c = "#e4deff";
          else if (d === 1) c = "#9a8ed0";
        }
        cells.push([5 + i + dx, 2 + j, c]);
      }
    });
    paint(cells);
    if (f % 24 >= 16) {
      const x = f < 24 ? 20 : 3, y = f < 24 ? 5 : 17;
      px(x, y, "#7f6ec8");
      if (f % 24 >= 18 && f % 24 < 22) { px(x - 1, y, "#b0a4e8"); px(x + 1, y, "#b0a4e8"); px(x, y - 1, "#b0a4e8"); px(x, y + 1, "#b0a4e8"); }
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
return play_card_club_ace_8bit;
},
function(){
const play_dice_red_clear_8bit = (() => {
  // 赤い透明サイコロ　12fps・40コマ
  const S = 24, N = 40;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = new Array(S * S);
  const W = "#ffffff";
  // 左面の目（x, y）。右面は左右反転して使う
  const PIPS = {
    2: [[1, 6, 2], [4, 11, 2]],
    3: [[1, 5, 2], [3, 8, 2], [5, 11, 2]],
    4: [[1, 6, 2], [4, 7, 2], [1, 10, 2], [4, 11, 2]],
    5: [[1, 5, 1], [5, 7, 1], [3, 9, 1], [1, 10, 1], [5, 12, 1]]
  };

  function px(x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function paint(cells) {
    for (const [a, b] of cells) { px(a - 1, b, K); px(a + 1, b, K); px(a, b - 1, K); px(a, b + 1, K); }
    for (const [a, b, c] of cells) px(a, b, c);
  }

  // 斜めから見た姿（左右2面と上面）
  function corner(ox, oy, left, right) {
    const cells = [];
    for (let x = 0; x < 15; x++) {
      const d = Math.abs(x - 7), s = d >> 1;
      for (let y = s; y <= 7 - s; y++) {
        const front = y === 7 - s, back = y === s;
        cells.push([ox + x, oy + y, front ? "#ffc4c8" : back ? "#ff8a94" : "#ff5466"]);
      }
      for (let y = 8 - s; y <= 15 - s; y++) {
        let c = x < 7 ? "#d8163a" : "#980a2c";
        if (x === 7) c = "#ff8a92";
        else if (y === 15 - s) c = x < 7 ? "#ff4a5e" : "#d42a48";
        cells.push([ox + x, oy + y, c]);
      }
    }
    paint(cells);
    // 上面の目
    for (let x = 6; x <= 8; x++) { px(ox + x, oy + 2, W); px(ox + x, oy + 4, W); }
    for (let x = 5; x <= 9; x++) px(ox + x, oy + 3, W);
    const face = (n, mirror) => {
      for (const [u, v, w] of PIPS[n]) {
        for (let k = 0; k < w; k++) {
          const x = mirror ? 14 - u - k : u + k;
          px(ox + x, oy + v, W);
          px(ox + x, oy + v + 1, mirror ? "#ffd0d8" : W);
        }
      }
    };
    face(left, false);
    face(right, true);
  }

  // 正面を向いた瞬間（手前の1面と上面）
  function front(ox, oy, n) {
    const cells = [];
    for (let y = 0; y < 4; y++) {
      const inset = 3 - y > 1 ? 1 : 0;
      for (let x = inset; x < 13 - inset; x++) cells.push([ox + x, oy + y, y === 0 ? "#ffb0b4" : "#ff5a6a"]);
    }
    for (let y = 4; y < 16; y++) {
      for (let x = 0; x < 13; x++) {
        let c = "#e81c3c";
        if (y === 4 || x === 0) c = "#ff8a92";
        else if (x === 12 || y === 15) c = "#a80c30";
        cells.push([ox + x, oy + y, c]);
      }
    }
    paint(cells);
    px(ox + 5, oy + 1, W); px(ox + 6, oy + 1, W); px(ox + 7, oy + 1, W);
    px(ox + 2, oy + 6, "#ff9aa2"); px(ox + 3, oy + 5, "#ff9aa2"); px(ox + 2, oy + 5, "#ff9aa2");
    const spot = {
      2: [[3, 7], [8, 11]],
      3: [[2, 6], [5, 9], [8, 12]],
      4: [[3, 7], [8, 7], [3, 11], [8, 11]],
      5: [[2, 6], [9, 6], [5, 9], [2, 12], [9, 12]]
    }[n];
    for (const [x, y] of spot) for (const [i, j] of [[0, 0], [1, 0], [0, 1], [1, 1]]) px(ox + x + i, oy + y + j, W);
  }

  function scene(f) {
    // くるんと跳ねて一回転
    const t = f - 12;
    const air = t >= 0 && t < 24;
    const lift = air ? Math.round(Math.sin((t + 1) / 25 * Math.PI) * 3) : 0;
    const turn = air ? Math.floor(t / 3) % 8 : 0;
    const y = 5 - lift;
    const pose = [[2, 3], [3], [3, 5], [5], [5, 4], [4], [4, 2], [2]][turn];
    if (pose.length === 2) corner(4, y, pose[0], pose[1]);
    else front(5, y, pose[0]);
    // 透ける光のきらめき
    if (f < 10) {
      const x = f < 5 ? 19 : 3, sy = f < 5 ? 6 : 18;
      px(x, sy, "#ff4060");
      if (f % 5 >= 1 && f % 5 < 4) { px(x - 1, sy, "#ff98a6"); px(x + 1, sy, "#ff98a6"); px(x, sy - 1, "#ff98a6"); px(x, sy + 1, "#ff98a6"); }
    }
    if (air && lift >= 2) {
      px(8, 21, "#c8a0b0"); px(11, 21, "#c8a0b0"); px(14, 21, "#c8a0b0");
    }
    if (!air) {
      const gx = 5 + (f % 12);
      if (f % 12 < 6) px(gx, y + 9 + (gx > 11 ? 0 : 1), "#ff8a92");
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
return play_dice_red_clear_8bit;
}
]);
