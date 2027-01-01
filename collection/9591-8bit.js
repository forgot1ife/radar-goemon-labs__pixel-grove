window.pixelBatch("9591-8bit",[
function(){
const daily_shopping_bag_8bit = (() => {
  // エコ買い物袋　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      const c = g[i] || (((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]) ? K : "");
      if (!c) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const sway = Math.round(Math.sin(f * Math.PI / 24));
    const hop = k => -Math.round(Math.max(0, Math.sin(f * Math.PI / 12 - k * 1.5)));
    // フランスパン
    art(4 + sway, 3 + hop(0), [
      ".TT..",
      "TtTb.",
      "TTtb.",
      "TtTb.",
      "TTtTb",
      ".TtTb",
      ".TTtb",
      ".TtTb",
      "..TTb",
      "..TTb"
    ], { T: "#eca44c", t: "#ffe09c", b: "#a85c20" });
    // 長ねぎ
    art(15 + sway, 3 + hop(2), [
      "G...G",
      "GG.GG",
      ".GgG.",
      ".GgG.",
      "..Gg.",
      "..gg.",
      "..pp.",
      "..WWv",
      "..WWv",
      "..WWv",
      "..WWv"
    ], { G: "#208438", g: "#68c848", p: "#c4ec98", W: "#fbfff4", v: "#c0d4b4" });
    // 赤いりんご
    art(9 + sway, 6 + hop(1), [
      "....l..",
      ".RRsRR.",
      "RHHRRRr",
      "RHRRRRr",
      "RRRRRrr",
      ".RRRrr."
    ], { l: "#58bc3c", s: "#70401c", R: "#e82c38", H: "#ff9c90", r: "#a81830" });
    const bag = [
      "hhhhhhhhhhhhhhhh",
      "dddddddddddddddd",
      "MHMkMMMMMMMMkMnn",
      "MHMkMMMMMMMMkMnn",
      "MHMMkkkkkkkkMMnn",
      "MHMMMMMWWMMMMMnn",
      "MHMMMMWWWWMMMMnn",
      "MMMMMMWWMMMMMnnn",
      ".nnnnnnnnnnnnnn."
    ];
    const P = { h: "#b0f4d8", d: "#24846c", M: "#4ccca4", H: "#90ecc8", n: "#309c80", k: "#175c4c", W: "#f2fff6" };
    bag.forEach((row, j) => {
      art(4 + (j < 4 ? sway : 0), 11 + j, [row], P);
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
return daily_shopping_bag_8bit;
},
function(){
const daily_lunch_box_red_8bit = (() => {
  // 赤いお弁当箱　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function dot(x, y, c) {
    post.push([x, y, c]);
  }
  function flush() {
    const out = g.slice();
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const BOX = [
    ".LLLLLLLLbbLLLLL.",
    "LLLLLLLLLbBLLLLLl",
    "LLLLLLLLLbBLLLLll",
    "LLLLLLLLLbBLLLlll",
    "rrrrrrrrrbBrrrrrr",
    "RHRRRRRRRbBRRRRrr",
    "kkkkkkkkkbBkkkkkk",
    "RHRRRRRRRyyRRRRrr",
    "RHRRRRRRRbBRRRRrr",
    "RRRRRRRRRbBRRRrrr",
    ".rrrrrrrrbBrrrrr."
  ];
  const PAL = { L: "#ff6460", l: "#e03c48", r: "#a41a34", R: "#e83640", H: "#ff9c90", k: "#54102c", b: "#5c7cec", B: "#2c449c", y: "#ffd444" };
  const JUMP = [0, 0, 0, 0, 1, 1, -1, -2, -3, -3, -3, -2, -1, 0, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0];

  function scene(f) {
    const p = f % 24, dy = JUMP[p];
    const squash = dy > 0;
    const top = squash ? 7 : 6 + dy;
    const rows = squash ? BOX.filter((_, j) => j !== 8) : BOX;
    art(3, top, rows, PAL);
    // ふたの花飾り
    px(6, top + 1, "#ffffff"); px(5, top + 2, "#ffffff"); px(6, top + 2, "#ffd030"); px(7, top + 2, "#ffffff"); px(6, top + 3, "#ffffff");
    // ふたを横切る艶
    if (p >= 13) {
      const gx = (p - 13) * 2;
      for (let j = 0; j < 4; j++) {
        for (const i of [gx - j + 1, gx - j + 2]) {
          const ch = BOX[j][i];
          if (ch === "L" || ch === "l") px(3 + i, top + j, "#ffd4cc");
        }
      }
    }
    // お箸ケース
    art(3, 18, [
      "CCCCCCCCCCCCsCCCCC",
      "cRRRRRRRRRRRsRRRRc"
    ], { C: "#fff2cc", c: "#d8a86c", R: "#f45c68", s: "#a87448" });
    if (p >= 8 && p < 12) {
      dot(2, 14, "#f89c10"); dot(21, 14, "#f89c10"); dot(2, 16, "#ffc038"); dot(21, 16, "#ffc038");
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
return daily_lunch_box_red_8bit;
},
function(){
const daily_thermos_flask_8bit = (() => {
  // 銀の保温ポット　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function dot(x, y, c) {
    post.push([x, y, c]);
  }
  function flush() {
    const out = g.slice();
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    art(3, 3, [
      "......kqqk.......",
      "....kqqkkkkk.....",
      "ss..kqkkkkkk.....",
      ".ss.kkkkkkkk.....",
      ".ssAWWSSSSCCc....",
      "..sAWWSSSSCCcHHH.",
      "...AWWSSSSCCcHHHH",
      "...AWWSSSSCCc..HH",
      "...ddddddddddd.HH",
      "...AWWSSSSCCc..HH",
      "...AWWSSSSCCc..HH",
      "...AWWSSSSCCc..HH",
      "...AWWSSSSCCc..HH",
      "...AWWSSSSCCcHHHH",
      "...AWWSSSSCCcHHH.",
      "...AWWSSSSCCc....",
      "...AWWSSSSCCc....",
      "...ddddddddddd..."
    ], { k: "#443858", q: "#8c7ca8", s: "#b8c4e0", A: "#9ca8c8", W: "#f8fbff", S: "#ccd6ee", C: "#8c98bc", c: "#646c90", H: "#443858", d: "#5c6488" });
    // 金属を横切る光
    const band = 3 + (f % 24);
    for (let y = 7; y <= 19; y++) {
      for (let x = 6; x <= 15; x++) {
        const u = x + Math.floor((y - 7) / 3);
        const i = y * S + x;
        if ((u === band || u === band + 1) && g[i] !== "#5c6488") px(x, y, u === band ? "#ffffff" : "#e8f8ff");
      }
    }
    // 注ぎ口の湯気
    for (let k = 0; k < 3; k++) {
      if ((k - Math.floor(f / 3) + 48) % 4 === 3) continue;
      dot(3 + Math.round(Math.sin(k * 1.6 - f * Math.PI / 12) * 0.7), 3 - k, "#8e86ac");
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
return daily_thermos_flask_8bit;
},
function(){
const daily_cutting_board_8bit = (() => {
  // 木のまな板と包丁　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function dot(x, y, c) {
    post.push([x, y, c]);
  }
  function flush() {
    const out = g.slice();
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const SLICE = [".ddd.", "dOOOd", "dOYOd", "doOod", ".ddd."];
  const SLICES = [[4, 12], [9, 13]];

  function scene(f) {
    rect(4, 5, 16, 1, "#ffdc9c");
    rect(3, 6, 18, 13, "#e8ac5c");
    rect(3, 6, 1, 12, "#ffdc9c");
    rect(4, 8, 5, 1, "#d08c44"); rect(11, 12, 8, 1, "#d08c44"); rect(5, 17, 9, 1, "#d08c44");
    rect(3, 18, 18, 1, "#b87434");
    rect(4, 19, 16, 1, "#94541f");
    px(19, 6, "#6c3818");
    const pal = { K, d: "#8c3008", O: "#f87818", o: "#d85410", y: "#ffa838", Y: "#ffd468", h: "#70381c", H: "#e0b484", s: "#a0b0d0", S: "#dce6fa", e: "#ffffff", G: "#48b040" };
    // 三徳包丁（ときどきトンと持ち上がる）
    const lift = f >= 36 && f < 40 ? -1 : 0;
    art(4, 7 + lift, [
      "..KKKKKKKKK.....",
      ".KsssssssssKKKKK",
      "KSSSSSSSSSSKHhHK",
      "KeeeeeeeeeeKhhhK",
      ".KKKKKKKKKKKKKKK"
    ], pal);
    for (const [x, y] of SLICES) art(x, y, SLICE, pal);
    art(14, 12, [
      ".ddd...",
      "dyOOdd.",
      "dyoOOOd",
      "dyOOdd.",
      ".ddd..."
    ], pal);
    // 刃のきらめき
    const p = f % 24;
    if (p < 11) {
      const gx = 5 + p;
      for (let j = 0; j < 3; j++) {
        if (gx - j >= 5 && gx - j <= 13) px(gx - j, 8 + j, "#ffffff");
        if (gx - j - 1 >= 5 && gx - j - 1 <= 13) px(gx - j - 1, 8 + j, "#74d4ff");
      }
    } else if (p < 17) {
      dot(5, 6 + lift, "#ffffff");
      const r = p === 11 || p === 16 ? 1 : 2;
      for (let k = 1; k <= r; k++) {
        const c = k === 1 ? "#ffffff" : "#38b4f4";
        dot(5 - k, 6 + lift, c); dot(5 + k, 6 + lift, c); dot(5, 6 + lift - k, c); dot(5, 6 + lift + k, c);
      }
    }
    // 人参の艶
    const [sx, sy] = SLICES[Math.floor(f / 8) % 2];
    const q = f % 8;
    if (q >= 2 && q < 7) {
      px(sx + 1, sy + 1, "#ffffff");
      if (q >= 3 && q < 6) px(sx + 2, sy + 1, "#fff0b8");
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
return daily_cutting_board_8bit;
},
function(){
const daily_frying_pan_egg_8bit = (() => {
  // フライパンと目玉焼き　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function dot(x, y, c) {
    post.push([x, y, c]);
  }
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f / 2) + seed * 2 + 48) % 6 >= 4) continue;
      dot(x + Math.round(Math.sin(k * 1.2 - f * Math.PI / 12 + seed * 2) * 0.8), y - k, "#8e86ac");
    }
  }
  function flush() {
    const out = g.slice();
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }
  function oval(cy, rx, ry, color) {
    for (let y = 8; y <= 21; y++) {
      for (let x = 2; x <= 18; x++) {
        if (((x - 10) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, color(x, y));
      }
    }
  }

  function scene(f) {
    // 持ち手
    for (const [x, y] of [[16, 11], [17, 10], [18, 9], [19, 8], [20, 7]]) {
      px(x, y, "#8878a8");
      px(x, y + 1, "#4c3c64");
      px(x - 1, y + 1, "#4c3c64");
    }
    oval(15, 7.6, 5.2, () => "#4a3c60");
    oval(14, 7.6, 5.2, (x, y) => (x - 10) + (y - 14) * 1.5 < -2 ? "#b0a4cc" : "#74688e");
    oval(14, 6.4, 4.1, () => "#2e2440");
    art(5, 11, [
      "...wwwww...",
      ".wwwwwwwww.",
      "wwwwwwwwwww",
      "wwwwwwwwwwc",
      ".wwwwwwwwc.",
      "...cvvvc..."
    ], { w: "#fffaf0", v: "#e8dccc", c: "#e8a448" });
    // ぷっくり黄身（小さく揺れる）
    const jig = f % 16 < 3 ? -1 : 0;
    art(8, 12 + jig, [
      ".yYY.",
      "yHYYo",
      "YYYoo",
      ".ooo."
    ], { y: "#ffd438", Y: "#ffb414", H: "#fff8c0", o: "#ee7408" });
    // 白身のふちがジュージュー
    let k = 0;
    for (const [x, y] of [[6, 13], [14, 14], [13, 11], [7, 15], [12, 16]]) {
      const p = (f + k++ * 5) % 12;
      if (p < 3) px(x, y, "#ffc860");
      else if (p < 6) { px(x, y, "#ffffff"); px(x, y + 1, "#f0a838"); }
    }
    for (const [x, y, off] of [[3, 9, 0], [15, 8, 4]]) {
      const p = (f + off) % 8;
      if (p < 4) dot(x + (x < 10 ? -(p >> 1) : p >> 1), y - (p >> 1), "#f89818");
    }
    steam(6, 7, 6, f, 0);
    steam(10, 7, 6, f, 1);
    steam(14, 7, 6, f, 2);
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
return daily_frying_pan_egg_8bit;
},
function(){
const daily_kettle_whistle_8bit = (() => {
  // 赤いホーローやかん　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function dot(x, y, c) {
    post.push([x, y, c]);
  }
  function flush() {
    const out = g.slice();
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }
  // 輪郭つきの湯気玉
  function puff(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") dot(x + i, y + j, row[i] === "o" ? "#8680a8" : row[i] === "l" ? "#d4d4ec" : "#ffffff");
    });
  }

  const BODY = [
    ".....ggggg.........",
    "...hhh...hhh.......",
    "..hh.......hh......",
    "..hh.......hh......",
    "..hh.......hh......",
    "...HRRRRRRRr.......",
    "..RHRRRRRRRRR...ss.",
    ".RHWRRRRRRRRRr..Rr.",
    "RHWRRRRRRRRRRRrRRr.",
    "RHRRRRRRRRRRRRRRr..",
    "RHRRRwRwRRRRRRRr...",
    "RRRRRRYRRRRRRRr....",
    "RRRRRwRwRRRRRRr....",
    ".rRRRRRRRRRRRr.....",
    "..rrrrrrrrrrr......",
    "...ddddddddd......."
  ];
  const PAL = { g: "#d09050", h: "#5c4870", H: "#ff9484", R: "#e62a38", r: "#a41230", W: "#ffffff", w: "#fff4f4", Y: "#ffd040", s: "#c8d2ea", d: "#64182c" };

  function scene(f) {
    art(3, 4, BODY, PAL);
    // 沸騰でカタカタするふた
    const lid = f % 8 >= 4 && f % 8 < 6 ? -1 : 0;
    art(8, 7 + lid, [".qkk.", "DDDDD"], { q: "#d8a060", k: "#8c5830", D: "#b41830" });
    // 赤胴を横切る艶
    const band = 11 + (f % 24);
    for (let y = 9; y <= 17; y++) {
      for (let x = 3; x <= 17; x++) {
        const u = x + Math.floor((y - 9) / 2);
        const c = g[y * S + x];
        if ((u === band || u === band + 1) && (c === PAL.R || c === PAL.r)) px(x, y, u === band ? "#ffb4a8" : "#ff6860");
      }
    }
    // ぽこぽこ昇る湯気
    for (let k = 0; k < 2; k++) {
      const p = (f + k * 12) % 24;
      if (p < 8) {
        puff(18, 7 - Math.floor(p / 4), [".o.", "oWo", ".o."]);
      } else if (p < 20) {
        puff(17, 3 - Math.floor((p - 8) / 6), [".oo..", "oWWo.", "oWWWo", "olllo", ".ooo."]);
      } else {
        const y = 2 - Math.floor((p - 20) / 2);
        dot(17, y + 1, "#8680a8"); dot(19, y, "#8680a8"); dot(21, y + 2, "#8680a8");
      }
    }
    // ピーッという勢い
    if (f % 6 < 3) { dot(21, 8, "#f89818"); dot(17, 8, "#f89818"); }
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
return daily_kettle_whistle_8bit;
},
function(){
const daily_soap_pump_white_8bit = (() => {
  // 白い泡ソープ瓶　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function dot(x, y, c) {
    post.push([x, y, c]);
  }
  function flush() {
    const out = g.slice();
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const FOAM = [
    { x: 4, h: 3, rows: [".ff.", "ffff", "fsss"] },
    { x: 3, h: 4, rows: [".ff..", "fffff", "ffffs", ".fss."] },
    { x: 3, h: 5, rows: ["..ff..", ".fffff", "fffffs", "ffffss", ".ffss."] }
  ];
  const BUB = [["#2c98dc", 0, -1], ["#2c98dc", -1, 0], ["#80d0fc", 1, 0], ["#80d0fc", 0, 1]];

  function scene(f) {
    const press = f >= 6 && f < 14 ? 1 : 0;
    const size = f < 10 ? 0 : f < 14 ? 1 : f < 36 ? 2 : f < 42 ? 1 : 0;
    // ポンプの軸
    for (let y = 9 + press; y <= 11; y++) { px(12, y, "#e4ecfc"); px(13, y, "#b4c0dc"); px(14, y, "#8894b8"); }
    art(8, 11, [
      "...ccccc...",
      "..WWWWWWg..",
      ".WHWWWWWgg.",
      "WHWWWbWWWgg",
      "WHWWbBbWWgg",
      "WHWbBBbbWgg",
      "WHWWbbbWWgg",
      "WWWWWWWWggg",
      ".ggggggggg."
    ], { c: "#8c9cc4", W: "#eef2fc", H: "#ffffff", g: "#b4c0e0", b: "#2890e0", B: "#78d0fc" });
    art(4, 7 + press, [
      ".WWWWWWWWWWW.",
      "WWggggggWWWg.",
      "Wg..........."
    ], { W: "#f6f8ff", g: "#b4c0e0" });
    // ノズル先の泡玉
    const foam = FOAM[size];
    art(foam.x, 7 + press - foam.h, foam.rows, { f: "#ffffff", s: "#bce0f8" });
    if (size === 2) px(foam.x + 2 + (f % 8 < 4 ? 0 : 1), 4 + press, "#a4d4f8");
    // ふわりと浮かぶシャボン
    for (const [x, start] of [[19, 14], [18, 28]]) {
      const p = (f - start + 48) % 48;
      if (p >= 24) continue;
      const y = 10 - Math.floor(p / 3), bx = x + Math.round(Math.sin(p * Math.PI / 8));
      if (p < 20) for (const [c, dx, dy] of BUB) dot(bx + dx, y + dy, c);
      else { dot(bx - 1, y - 1, "#80d0fc"); dot(bx + 1, y - 1, "#80d0fc"); dot(bx - 1, y + 1, "#80d0fc"); dot(bx + 1, y + 1, "#80d0fc"); }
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
return daily_soap_pump_white_8bit;
},
function(){
const daily_towel_folded_pink_8bit = (() => {
  // ピンクのフェイスタオル　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function dot(x, y, c) {
    post.push([x, y, c]);
  }
  function flush() {
    const out = g.slice();
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const PAL = { P: "#ffa0c4", H: "#ffd0e2", p: "#e4709c", d: "#a83c6c", w: "#fff0f6" };

  function scene(f) {
    const a = f * Math.PI / 24;
    const lift = Math.sin(a) > 0.35 ? 1 : 0;
    const dx = Math.round(-Math.cos(a) * 0.8);
    // 上の段（ふっくら持ち上がって左右に揺れる）
    const top = [
      ".HHHHHHHHHHHHHH.",
      "HHHHHHHHHHHHwwHH",
      "PHHHHHHHHHHHwwHP",
      "PPPPPPPPPPPPwwPP",
      "PPPPPPPPPPPPwwPp",
      "pppppppppppppppp"
    ];
    if (lift) top.splice(3, 0, "PPPPPPPPPPPPwwPP");
    art(4 + dx, 6 - lift, top, PAL);
    art(3, 12, [
      ".dddddddddddddddd.",
      "PHHHHHHHHHHHHwwHPp",
      "PPPPPPPPPPPPPwwPpp",
      "pppppppppppppwwppp",
      ".dddddddddddddddd.",
      "PHHHHHHHHHHHHwwHPp",
      "PPPPPPPPPPPPPwwPpp",
      ".pppppppppppppppp."
    ], PAL);
    // 白い花の刺しゅうと葉
    [
      "..WW...",
      ".gWWg..",
      "WWYYWW.",
      "WWYYWW.",
      ".gWWg..",
      "..WW..."
    ].forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") px(7 + dx + i, 6 - lift + j, { W: "#ffffff", Y: "#ffc420", g: "#3ca04c" }[row[i]]);
      }
    });
    // ふんわり清潔なきらめき
    for (const [x, y, off] of [[5, 3, 0], [18, 3, 12]]) {
      const p = (f + off) % 24;
      if (p >= 10) continue;
      dot(x, y, "#f4509c");
      if (p >= 2 && p < 8) { dot(x - 1, y, "#ff80b8"); dot(x + 1, y, "#ff80b8"); dot(x, y - 1, "#ff80b8"); dot(x, y + 1, "#ff80b8"); }
      if (p >= 4 && p < 6) { dot(x - 2, y, "#ffa8d0"); dot(x + 2, y, "#ffa8d0"); }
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
return daily_towel_folded_pink_8bit;
},
function(){
const daily_watering_can_green_8bit = (() => {
  // 緑のじょうろ　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function dot(x, y, c) {
    post.push([x, y, c]);
  }
  function flush() {
    const out = g.slice();
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const PAL = { l: "#a4ec6c", G: "#3cb444", d: "#1c7434", k: "#14502c", W: "#f0ffe8", b: "#48b4f0" };

  function scene(f) {
    // 持ち手と本体
    art(3, 4, [
      "...lGGGd...",
      ".lGd...lGd.",
      ".lG.....Gd.",
      "lG.......Gd",
      "lG.......Gd",
      "lG.......Gd",
      "llllllllllG",
      "lkkkkkkkkGd",
      "llGGGGGGGGd",
      "lGGGGGGGGdd",
      "lGGGGWWGGdd",
      "lGGGWWWGGdd",
      "lGGWWWGGGdd",
      "lGGdGGGGGdd",
      "lGGGGGGGGdd",
      ".ddddddddd."
    ], PAL);
    // タンクの水面がゆれる
    const w = f % 16 < 8 ? 0 : 1;
    for (let x = 4; x <= 11; x++) if ((x + w) % 4 < 2) px(x, 11, "#48b4f0");
    // 注ぎ口
    for (const [x, y] of [[14, 15], [15, 14], [16, 13], [17, 12], [17, 11], [18, 10]]) px(x, y, "#3cb444");
    for (const [x, y] of [[14, 14], [15, 13], [16, 12], [16, 11], [17, 10]]) px(x, y, "#a4ec6c");
    for (const [x, y] of [[14, 16], [15, 15], [16, 14], [17, 13]]) px(x, y, "#1c7434");
    // ハス口
    art(16, 6, [
      "ll...",
      "lGk..",
      ".GGk.",
      "..GGk",
      "...dd"
    ], PAL);
    // 降り注ぐ水のシャワー
    for (const [x, y0, off] of [[21, 11, 0], [19, 12, 4], [17, 15, 8], [21, 11, 6], [19, 12, 10], [17, 15, 2]]) {
      const p = (f + off) % 12;
      const y = y0 + Math.floor(p * 0.75);
      if (y > 20) continue;
      dot(x, y, "#2494ec");
      if (p > 1) dot(x, y - 1, "#80d4ff");
    }
    const s = f % 12;
    if (s < 4) { dot(17 - (s >> 1), 20 - (s >> 1), "#48b4f0"); dot(21, 20 - (s >> 1), "#80d4ff"); }
    // きらり
    if (f % 24 >= 8 && f % 24 < 14) { dot(21, 7, "#28a8f8"); if (f % 24 >= 10 && f % 24 < 12) { dot(21, 6, "#80d4ff"); dot(21, 8, "#80d4ff"); dot(20, 7, "#80d4ff"); } }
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
return daily_watering_can_green_8bit;
},
function(){
const daily_calendar_desk_8bit = (() => {
  // 卓上ミニカレンダー　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      const c = g[i] || (((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]) ? K : "");
      if (!c) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, Math.floor(i / S), 1, 1);
    }
  }

  // 2枚のページ（今日の丸と祝日の位置が違う）
  const MARKS = [{ today: [12, 12], holiday: [10, 16] }, { today: [8, 14], holiday: [14, 10] }];

  function pagePixel(x, y, v, blink) {
    const { today, holiday } = MARKS[v];
    const onGrid = x >= 6 && x <= 16 && y >= 10 && y <= 16 && x % 2 === 0 && y % 2 === 0;
    if (x === today[0] && y === today[1]) return blink ? "#ffa010" : "#ff7808";
    if (blink && Math.abs(x - today[0]) + Math.abs(y - today[1]) === 1) return "#ffd460";
    if (onGrid) return x === 6 || (x === holiday[0] && y === holiday[1]) ? "#f0303c" : "#2c70e4";
    return x >= 17 ? "#e4e8f8" : "#ffffff";
  }

  function scene(f) {
    const p = f % 24, cur = Math.floor(f / 24);
    const flipping = p >= 8 && p < 20;
    const line = flipping ? 18 - Math.floor((p - 8) * 11 / 12) : 0;
    const blink = f % 8 < 4;
    // 三角スタンドの側面と台
    rect(19, 8, 1, 11, "#c4cce4");
    rect(20, 12, 1, 7, "#98a2c4");
    rect(3, 19, 18, 1, "#d0d8ec");
    rect(4, 20, 16, 1, "#98a2c4");
    rect(4, 6, 15, 3, "#ee3844");
    rect(4, 6, 15, 1, "#ff847c");
    for (let y = 9; y <= 18; y++) {
      for (let x = 4; x <= 18; x++) {
        const v = p < 8 ? cur : p >= 20 || y > line ? 1 - cur : cur;
        px(x, y, pagePixel(x, y, v, blink));
      }
    }
    if (flipping) {
      // めくれた紙の裏と影
      rect(5, line - 1, 15, 1, "#f4f6ff");
      rect(5, line, 15, 1, "#a8b4d8");
      px(19, line - 2, "#dce2f6");
      if (line < 18) rect(4, line + 1, 15, 1, "#c4cce4");
    }
    // 上へ抜けていくページ
    if (p >= 19 && p < 22) rect(7, 3, 9, 1, "#eef2ff");
    for (const x of [6, 9, 13, 16]) {
      px(x, 4, "#c8d2ee"); px(x, 5, "#6c769c"); px(x, 6, "#a0aacc");
    }
    // 金具の光
    const ring = [6, 9, 13, 16][Math.floor(f / 3) % 4];
    if (f % 24 < 12) px(ring, 4, "#ffffff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return daily_calendar_desk_8bit;
}
]);
