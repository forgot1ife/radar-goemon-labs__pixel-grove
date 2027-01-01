window.pixelBatch("9931-8bit",[
function(){
const street_coin_locker_8bit = (() => {
  // 駅のコインロッカー　12fps・48コマ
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
  function lit(c, k) {
    const n = parseInt(c.slice(1), 16);
    return "#" + [n >> 16, (n >> 8) & 255, n & 255]
      .map(v => Math.round(v + (255 - v) * k).toString(16).padStart(2, "0")).join("");
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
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
    // 天面と側面
    rect(5, 3, 16, 1, "#e0f7ff");
    rect(4, 4, 16, 1, "#b4e8fc");
    rect(20, 4, 1, 14, "#2c668f");
    rect(18, 5, 2, 14, "#357aa8");
    rect(3, 5, 15, 14, K);
    // 6つの扉
    const door = (x, y, h) => {
      for (let j = 0; j < h; j++) {
        for (let i = 0; i < 4; i++) {
          let c = i === 0 || j === 0 ? "#c4eeff" : i === 3 ? "#52acdc" : "#7cd0f6";
          const d = x + i + y + j - (6 + f);
          if (d === 0 || d === 1) c = lit(c, 0.7);
          px(x + i, y + j, c);
        }
      }
      rect(x + 1, y + 1, 2, 1, "#2f749f");
    };
    for (const x of [4, 9, 14]) {
      door(x, 5, 6);
      door(x, 12, 6);
    }
    rect(3, 18, 15, 1, "#3d86b8");
    rect(3, 19, 17, 1, "#646c8c");
    rect(4, 20, 2, 1, "#454b68");
    rect(16, 20, 2, 1, "#454b68");
    // 取っ手と空きランプ
    [[4, 5], [14, 5], [4, 12], [9, 12], [14, 12]].forEach(([x, y]) => {
      rect(x + 2, y + 3, 1, 2, "#f6f8ff");
      px(x + 2, y + 4, "#3a5878");
    });

    // 使用中ランプ
    const level = Math.round((Math.sin(f * Math.PI / 12) + 1));
    rect(10, 6, 2, 2, ["#a8102a", "#f02a40", "#ff7a86"][level]);
    px(10, 6, "#ffd0d4");
    if (level === 2) post.push([9, 6, "#ff9ca6"], [12, 6, "#ff9ca6"], [9, 7, "#ff9ca6"], [12, 7, "#ff9ca6"]);

    // 揺れる鍵
    const swing = Math.sin(f * Math.PI / 12 + 0.6);
    const a = Math.round(swing * 0.45), b = Math.round(swing);
    const key = [
      [10 + a, 9, "#ffe35a"], [11 + a, 9, "#ffd028"], [12 + a, 9, "#ffd028"],
      [10 + a, 10, "#ffd028"], [11 + a, 10, "#8a5208"], [12 + a, 10, "#e09c10"],
      [10 + a, 11, "#ffd028"], [11 + a, 11, "#e09c10"], [12 + a, 11, "#e09c10"],
      [11 + b, 12, "#ffd028"], [11 + b, 13, "#ffd028"], [12 + b, 13, "#e09c10"],
      [11 + b, 14, "#ffd028"], [11 + b, 15, "#ffd028"], [12 + b, 15, "#e09c10"]
    ];
    rect(11, 8, 1, 1, "#f6f8ff");
    for (const [x, y] of key) {
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) px(x + dx, y + dy, K);
    }
    for (const [x, y, c] of key) px(x, y, c);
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
return street_coin_locker_8bit;
},
function(){
const street_park_fountain_8bit = (() => {
  // 公園の丸い噴水　12fps・48コマ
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
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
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
    // 白い石の水盤
    rect(5, 14, 14, 1, "#eef1fc");
    rect(3, 15, 18, 2, "#eef1fc");
    rect(5, 15, 14, 2, "#2f9cf0");
    rect(6, 15, 12, 1, "#1a6fc8");
    rect(3, 17, 18, 1, "#ffffff");
    rect(3, 18, 18, 1, "#d2d7ea");
    rect(4, 19, 16, 1, "#b0b8d2");
    rect(6, 20, 12, 1, "#8891b0");
    for (const x of [7, 12, 16]) rect(x, 18, 1, 2, "#8891b0");
    // 水面のきらめき
    const w = Math.floor(f / 3) % 4;
    [6, 10, 14].forEach(x => {
      px(x + w, 16, "#9fe0ff");
    });
    // 中央の台と小皿
    rect(11, 10, 2, 7, "#eef1fc");
    rect(12, 10, 1, 7, "#aab2ce");
    rect(9, 9, 6, 1, "#ffffff");
    rect(10, 10, 4, 1, "#b8c0da");

    // 流れる水のアーチ
    const flow = ["#0a63cc", "#1787ea", "#34acff", "#86dcff"];
    const arc = (pts, shift) => pts.forEach(([x, y], i) => {
      const c = flow[(i + 64 - f + shift) % 4];
      post.push([x, y, c], [23 - x, y, c]);
    });
    arc([[10, 5], [9, 4], [8, 4], [7, 4], [6, 5], [5, 6], [4, 7], [4, 8], [3, 9], [3, 10], [3, 11], [3, 12], [3, 13], [4, 14]], 0);
    arc([[10, 7], [9, 6], [8, 7], [7, 8], [7, 9], [7, 10], [7, 11], [7, 12], [7, 13], [7, 14]], 2);

    // 中央の噴き上げ
    const top = 3 + Math.round(Math.sin(f * Math.PI / 6));
    for (let y = 8; y >= top; y--) {
      const c = flow[(8 - y + 64 - f) % 4];
      post.push([11, y, c], [12, y, flow[(9 - y + 64 - f) % 4]]);
    }
    const s = f % 6 < 3 ? 0 : 1;
    post.push([9 - s, top + s, "#34acff"], [14 + s, top + s, "#34acff"]);

    // はじける水しぶき
    const t = f % 8;
    if (t < 6) {
      const r = Math.floor(t / 2);
      const pts = [[[3, 14]], [[2, 13], [5, 13]], [[2, 12], [6, 12]]][r];
      pts.forEach(([x, y]) => post.push([x, y, "#34acff"], [23 - x, y, "#34acff"]));
      post.push([8 - r, 14 - r, "#86dcff"], [15 + r, 14 - r, "#86dcff"]);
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
return street_park_fountain_8bit;
},
function(){
const street_road_sign_stop_8bit = (() => {
  // 赤い八角標識　12fps・48コマ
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
  function lit(c, k) {
    const n = parseInt(c.slice(1), 16);
    return "#" + [n >> 16, (n >> 8) & 255, n & 255]
      .map(v => Math.round(v + (255 - v) * k).toString(16).padStart(2, "0")).join("");
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const sign = [
    "....WWWWWWWW....",
    "...WWhhhhhhWW...",
    "..WWhhRRRRRRWW..",
    ".WWhhRRRRRRRRWW.",
    "WWhhRRRRRRRRRRWW",
    "WWhRRRRRRRRRRRWW",
    "WWRRRRRRRRRRRRWW",
    "WWRRRRRRRRRRRRWW",
    "WWRRRRRRRRRRRrWW",
    "WWRRRRRRRRRRrrWW",
    ".WWRRRRRRRRrrWW.",
    "..WWrrrrrrrrWW..",
    "...WWrrrrrrWW...",
    "....SSSSSSSS...."
  ];
  const pal = { W: "#ffffff", S: "#c6cce2", h: "#ff5a64", R: "#e81e32", r: "#b30e26" };

  function scene(f) {
    // 銀のポールと台座
    rect(11, 17, 1, 3, "#eef1fb");
    rect(12, 17, 1, 3, "#8a93b4");
    rect(9, 20, 6, 1, "#aab2cc");
    // そよぐ草
    const s = Math.round(Math.sin(f * Math.PI / 12));
    for (const x of [7, 16]) {
      rect(x, 19, 1, 2, "#2fa848");
      px(x + s, 18, "#6cd85a");
      px(x - 1 + (x > 12 ? 2 : 0), 20, "#1f8238");
    }
    // 八角形の標識と斜めに滑る光沢
    sign.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        let c = pal[row[i]];
        if (!c) continue;
        const d = i + j - (f - 8);
        if (d >= 0 && d <= 3) c = lit(c, d === 1 || d === 2 ? 0.62 : 0.32);
        px(4 + i, 3 + j, c);
      }
    });
    // 光が抜けたあとの星きらり
    if (f >= 30 && f < 40) {
      const r = f < 33 || f >= 37 ? 1 : 2;
      for (let k = 1; k <= r; k++) {
        post.push([18 - k, 4, "#ffc400"], [18 + k, 4, "#ffc400"], [18, 4 - k, "#ffc400"], [18, 4 + k, "#ffc400"]);
      }
      post.push([18, 4, "#ffffff"]);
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
return street_road_sign_stop_8bit;
},
function(){
const street_mailbox_home_8bit = (() => {
  // 家の赤い郵便受け　12fps・48コマ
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
  // 下地に重なる部分は濃い縁で区切る
  function over(cells) {
    for (const [cx, cy] of cells) {
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        if (g[(cy + dy) * S + cx + dx]) g[(cy + dy) * S + cx + dx] = K;
      }
    }
    for (const [cx, cy, c] of cells) px(cx, cy, c);
  }
  function cellsOf(x, y, rows, pal) {
    const cells = [];
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (pal[row[i]]) cells.push([x + i, y + j, pal[row[i]]]);
    });
    return cells;
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    // 白い木の柱と草
    rect(10, 16, 4, 5, "#f0f2fb");
    rect(10, 16, 1, 5, "#ffffff");
    rect(13, 16, 1, 5, "#aab2ce");
    px(12, 18, "#c2c8de");
    px(12, 19, "#c2c8de");
    rect(9, 16, 6, 1, "#c8cee4");
    rect(8, 20, 2, 1, "#2fa848");
    rect(14, 20, 2, 1, "#2fa848");
    px(8, 19, "#6cd85a");
    px(15, 19, "#6cd85a");
    // 丸屋根の赤い本体
    [[9, 16, "#ff8a8c"], [7, 18, "#ff6a70"], [6, 19, "#f4404e"], [6, 20, "#e22438"], [6, 20, "#e22438"],
      [6, 20, "#e22438"], [6, 20, "#e22438"], [6, 20, "#c81a32"], [6, 20, "#a8102a"]].forEach(([a, b, c], j) => {
      rect(a, 7 + j, b - a + 1, 1, c);
    });
    rect(10, 8, 5, 1, "#ffc0c0");
    // 開いた投函口
    over(cellsOf(6, 8, [
      ".pp..",
      "pddp.",
      "pdddp",
      "pdddp",
      "pdddp",
      "pdddp",
      "pdddp",
      ".ppp."
    ], { p: "#ff9aa0", d: "#4a0618" }));

    // そよ風に揺れる白い封筒
    const dy = Math.round(Math.sin(f * Math.PI / 8) * 0.7);
    const dx = Math.round(Math.sin(f * Math.PI / 12) * 0.5);
    over(cellsOf(3 + dx, 11 + dy, [
      "WWWWWW",
      "sWWWsR",
      "WssssW",
      "SSSSSS"
    ], { W: "#ffffff", s: "#98a4cc", S: "#c4cbe6", R: "#2f7fe0" }));

    // 上がる赤い旗
    const t = (f + 16) % 48;
    const state = t >= 12 && t < 36 ? 2 : (t >= 8 && t < 40 ? 1 : 0);
    const gold = "#ffc820", red = "#ff2a40", pink = "#ff8088";
    let cells;
    if (state === 2) {
      const w = Math.floor(f / 5) % 2;
      cells = [];
      for (let y = 4; y <= 12; y++) cells.push([16, y, gold]);
      for (let i = 0; i < 4; i++) {
        const off = i >= 2 ? w : 0;
        cells.push([17 + i, 4 + off, pink], [17 + i, 5 + off, red], [17 + i, 6 + off, red]);
      }
    } else if (state === 1) {
      cells = [[15, 12, gold], [16, 11, gold], [17, 10, gold], [18, 9, gold]];
      for (let x = 18; x <= 20; x++) cells.push([x, 6, pink], [x, 7, red], [x, 8, red]);
    } else {
      cells = [[15, 12, gold], [16, 12, gold], [17, 12, gold], [18, 12, gold]];
      for (let x = 17; x <= 20; x++) cells.push([x, 13, pink], [x, 14, red]);
    }
    over(cells);
    over([[15, 12, "#fff08a"]]);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return street_mailbox_home_8bit;
},
function(){
const street_trash_park_8bit = (() => {
  // 公園のくずかご　12fps・48コマ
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
  // 下地に重なる部分は濃い縁で区切る
  function over(x, y, rows, pal) {
    const cells = [];
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (pal[row[i]]) cells.push([x + i, y + j, pal[row[i]]]);
    });
    for (const [cx, cy] of cells) {
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        if (g[(cy + dy) * S + cx + dx]) g[(cy + dy) * S + cx + dx] = K;
      }
    }
    for (const [cx, cy, c] of cells) px(cx, cy, c);
  }
  function lit(c, k) {
    const n = parseInt(c.slice(1), 16);
    return "#" + [n >> 16, (n >> 8) & 255, n & 255]
      .map(v => Math.round(v + (255 - v) * k).toString(16).padStart(2, "0")).join("");
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    // 丸いふた
    [[8, 15], [6, 17], [5, 18], [5, 18], [5, 18], [5, 18]].forEach(([a, b], j) => {
      rect(a, 3 + j, b - a + 1, 1, j < 2 ? "#4cc480" : "#2a9a60");
    });
    rect(8, 4, 5, 1, "#a8f0c0");
    rect(5, 6, 1, 3, "#6cd898");
    rect(17, 5, 2, 4, "#1a7048");
    // 大きな投入口
    rect(9, 5, 6, 1, "#06241a");
    rect(8, 6, 8, 2, "#06241a");
    rect(9, 8, 6, 1, "#124a32");
    // 縁と胴体
    rect(4, 9, 16, 1, "#94e6b4");
    rect(4, 10, 16, 1, "#1c7048");
    rect(5, 11, 14, 9, "#238c58");
    rect(5, 11, 14, 1, "#145434");
    rect(6, 12, 1, 8, "#52c886");
    rect(8, 12, 1, 8, "#1a7046");
    rect(15, 12, 1, 8, "#1a7046");
    rect(16, 12, 3, 8, "#14603e");
    rect(6, 20, 12, 1, "#0e4a30");

    // 優しく滑る木漏れ日
    const spots = [0, 24].map(k => {
      const t = (f + k) % 48;
      return [2 + t * 0.44, 8 + t * 0.28];
    });
    for (let y = 3; y <= 20; y++) {
      for (let x = 4; x <= 19; x++) {
        const c = g[y * S + x];
        if (!c || c === "#06241a" || c === "#124a32") continue;
        if (spots.some(([cx, cy]) => (x - cx) * (x - cx) + (y - cy) * (y - cy) < 4.6)) px(x, y, lit(c, 0.34));
      }
    }

    // 小さな葉のマーク
    over(9, 13, [
      ".CCCC.",
      "CCCgGC",
      "CCggGC",
      "CgGGCC",
      "CdCCCC",
      ".CCCC."
    ], { C: "#f4ffe4", g: "#8ae04c", G: "#28a440", d: "#1c7034" });

    // ひらりと舞う葉
    const lx = 19 + Math.round(Math.cos(f * Math.PI / 24));
    const ly = 5 + Math.round(Math.sin(f * Math.PI / 12) * 1.4);
    const flip = Math.floor(f / 6) % 2;
    over(lx - 1, ly - 1, flip ? [".aa", "ab.", "b.."] : ["a..", "aab", ".b."], { a: "#d8f04a", b: "#7cae20" });
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return street_trash_park_8bit;
},
function(){
const street_solar_lamp_8bit = (() => {
  // ソーラー街路灯　12fps・48コマ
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
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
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
    // 傾いた青いソーラーパネル
    rect(8, 2, 13, 1, "#f2f4fd");
    for (let j = 1; j <= 3; j++) {
      const a = 8 - j;
      for (let i = 0; i < 13; i++) {
        let c = i % 4 === 0 ? "#8cccff" : j === 1 ? "#3a86ee" : "#1f5cc8";
        const d = i + j - Math.floor(f / 2);
        if (d === 0 || d === 1) c = "#c8ecff";
        if (i === 0 || i === 12) c = "#d4daee";
        px(a + i, 2 + j, c);
      }
    }
    rect(4, 6, 13, 1, "#8c96ba");
    // 支柱と笠
    rect(11, 7, 1, 1, "#e4e8f6");
    rect(12, 7, 1, 1, "#8a93b4");
    rect(9, 8, 6, 1, "#c8cee6");

    // 温かい白色の丸いライト
    const p = (Math.sin(f * Math.PI / 12) + 1) / 2;
    const level = Math.min(2, Math.floor(p * 3));
    const edge = ["#ffb21c", "#ffc638", "#ffda5c"][level];
    const mid = ["#ffd860", "#ffe88c", "#fff4b4"][level];
    const core = ["#fff2bc", "#fffbe0", "#ffffff"][level];
    rect(9, 9, 6, 1, mid);
    rect(8, 10, 8, 3, edge);
    rect(9, 10, 6, 3, mid);
    rect(10, 10, 3, 2, core);
    rect(9, 13, 6, 1, edge);

    // ポールと台座
    rect(9, 14, 6, 1, "#aab2d0");
    rect(11, 15, 1, 4, "#eef1fb");
    rect(12, 15, 1, 4, "#8a93b4");
    rect(10, 19, 4, 1, "#c8cee6");
    rect(8, 20, 8, 1, "#99a2c2");

    // 脈打つ光
    const len = 1 + Math.round(p * 2);
    for (let k = 0; k < len; k++) {
      const c = k === 2 ? "#ffc830" : "#ff9e00";
      post.push([6 - k, 11, c], [17 + k, 11, c]);
    }
    for (let k = 0; k < Math.max(1, len - 1); k++) {
      post.push([6 - k, 14 + k, "#ff9e00"], [17 + k, 14 + k, "#ff9e00"]);
      post.push([6 - k, 9 - (k ? 1 : 0), "#ffb618"], [17 + k, 9 - (k ? 1 : 0), "#ffb618"]);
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
return street_solar_lamp_8bit;
},
function(){
const deco_christmas_wreath_8bit = (() => {
  // 赤い実のリース　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  // 下地に重なる部分は濃い縁で区切る
  function over(x, y, rows, pal, shift = []) {
    const cells = [];
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (pal[row[i]]) cells.push([x + i + (shift[j] || 0), y + j, pal[row[i]]]);
    });
    for (const [cx, cy] of cells) {
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        if (g[(cy + dy) * S + cx + dx]) g[(cy + dy) * S + cx + dx] = K;
      }
    }
    for (const [cx, cy, c] of cells) px(cx, cy, c);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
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
    // モミの葉の輪
    for (let y = 3; y <= 20; y++) {
      for (let x = 3; x <= 20; x++) {
        const dx = x - 11.5, dy = y - 12;
        const d = Math.hypot(dx, dy);
        if (d < 4.2 || d > 8.7) continue;
        if (d > 7.9 && (x + 2 * y) % 4 === 0) continue;
        const tuft = (x * 2 + y * 3) % 7;
        let c = tuft < 2 ? "#3fae50" : tuft < 5 ? "#22803e" : "#14602f";
        if (dx + dy < -5 && tuft < 4) c = "#6ccc60";
        if (dx + dy > 7 && tuft > 2) c = "#0f4c28";
        px(x, y, c);
      }
    }

    // 赤い木の実
    const berry = { R: "#e81c36", H: "#ffb0b8", r: "#a80e28" };
    [[4, 9], [17, 9], [5, 16], [16, 16], [11, 19]].forEach(([x, y]) => over(x, y, ["HR", "Rr"], berry));

    // 揺れる金の鈴
    const gold = { Y: "#ffd428", H: "#fffbd0", y: "#d8900c", o: "#8a5208" };
    const bell = [".Y.", "HYy", "YYy", ".o."];
    const sa = Math.round(Math.sin(f * Math.PI / 12));
    const sb = Math.round(Math.sin(f * Math.PI / 12 + 1.6));
    over(8, 8, bell, gold, [0, 0, sa, sa]);
    over(13, 9, bell, gold, [0, 0, sb, sb]);

    // 赤いリボン
    over(7, 3, [
      "rRR....RRr",
      "RHHRkkRHHR",
      "RRRRkkRRRR",
      ".rr.RR.rr.",
      "...R..R..."
    ], { R: "#ee2440", r: "#b00e2a", H: "#ff8a94", k: "#c01430" });

    // 順に瞬く星光
    [[4, 5], [19, 18], [19, 5], [4, 19]].forEach(([x, y], i) => {
      const t = (f + i * 12) % 48;
      if (t >= 12) return;
      const r = t >= 3 && t < 9 ? 2 : 1;
      for (let k = 1; k <= r; k++) {
        post.push([x - k, y, "#ffb400"], [x + k, y, "#ffb400"], [x, y - k, "#ffb400"], [x, y + k, "#ffb400"]);
      }
      post.push([x, y, "#fff6a0"]);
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
return deco_christmas_wreath_8bit;
},
function(){
const deco_paper_star_gold_8bit = (() => {
  // 立体金の星飾り　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function lit(c, k) {
    const n = parseInt(c.slice(1), 16);
    return "#" + [n >> 16, (n >> 8) & 255, n & 255]
      .map(v => Math.round(v + (255 - v) * k).toString(16).padStart(2, "0")).join("");
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const side = (p, a, b) => (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]);

  function scene(f) {
    const tilt = Math.sin(f * Math.PI / 24) * 0.15;
    const cx = 11.5, cy = 13, R = 8.9, r = 4.4;
    const pt = k => {
      const t = -Math.PI / 2 + tilt + k * Math.PI / 5;
      const rad = k % 2 ? r : R;
      return [cx + Math.cos(t) * rad, cy + Math.sin(t) * rad];
    };
    const tones = ["#fff48c", "#ffd626", "#eca010", "#b86608"];

    // 折り目で明暗が分かれる10面の星
    for (let k = 0; k < 10; k++) {
      const a = [cx, cy], b = pt(k), c = pt(k + 1);
      const mid = -Math.PI / 2 + (k + 0.5) * Math.PI / 5;
      const facing = Math.cos(mid + Math.PI * 0.75);
      const tone = tones[Math.min(3, (k % 2 ? 0 : 1) + (facing > 0.4 ? 0 : facing > -0.5 ? 1 : 2))];
      for (let y = 4; y <= 20; y++) {
        for (let x = 3; x <= 20; x++) {
          const s1 = side([x, y], a, b), s2 = side([x, y], b, c), s3 = side([x, y], c, a);
          if (s1 >= -0.01 && s2 >= -0.01 && s3 >= -0.01) {
            const d = x + y - Math.floor(f * 1.2) + 2;
            px(x, y, d === 0 || d === 1 ? lit(tone, 0.75) : tone);
          }
        }
      }
    }

    // 赤い吊り紐
    const hx = Math.round(Math.sin(tilt) * R);
    [[11, 2], [12, 2], [10, 3], [13, 3], [11 + hx, 4], [12 + hx, 4]].forEach(([x, y]) => px(x, y, "#ee2440"));

    // まばゆいきらめき
    [[4, 6], [19, 18], [19, 6], [4, 19]].forEach(([x, y], i) => {
      const t = (f + i * 12 + 4) % 48;
      if (t >= 12) return;
      const len = t >= 3 && t < 9 ? 2 : 1;
      for (let k = 1; k <= len; k++) {
        post.push([x - k, y, "#ffaa00"], [x + k, y, "#ffaa00"], [x, y - k, "#ffaa00"], [x, y + k, "#ffaa00"]);
      }
      post.push([x, y, "#fff6a0"]);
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
return deco_paper_star_gold_8bit;
},
function(){
const deco_mini_cactus_pot_8bit = (() => {
  // 三連ミニサボテン　12fps・48コマ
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
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const green = { L: "#8ce860", G: "#3cb450", d: "#1c7440", S: "#fffac0", F: "#ff5c9c", Y: "#ffd028", H: "#ffc0d8" };
  const cacti = [
    // 丸型
    { x: 3, rows: [".HF..", ".FYF.", ".LGG.", "LGSGd", "LSGGd", "LGGSd", ".GGd."] },
    // 柱型
    { x: 9, rows: ["..Y..", ".LGd.", ".LSd.", ".LGdG", ".LGdd", "GLSd.", "GGGd.", ".LGd.", ".LSd.", ".LGd.", ".LGd."] },
    // うさぎ耳型
    { x: 15, rows: ["LG.LG", "LS.Sd", "LG.Gd", ".G.G.", ".LGd.", "LGGGd", "LSGSd", "LGGGd", "LGSGd", ".GGd."] }
  ];
  const pots = [
    ["#ffd4e0", "#ff94b4", "#d85c84"],
    ["#d4fcea", "#78dcb4", "#3ca482"],
    ["#e4dcff", "#b09cf4", "#7c68c4"]
  ];

  // 下から上へ順に「ぷるん」と揺らして描く
  function cactus(c, i, f) {
    const t = (f - i * 16 + 48) % 48;
    const s = t < 16 ? Math.sin(t * Math.PI / 4) * (1 - t / 18) : 0;
    let rows = c.rows.slice();
    const mid = Math.floor(rows.length / 2);
    if (t >= 1 && t < 3) rows.splice(mid, 1);
    else if (t >= 3 && t < 7) rows.splice(mid, 0, rows[mid]);
    const top = 14 - rows.length;
    rows.forEach((row, j) => {
      const height = (rows.length - j) / rows.length;
      const dx = Math.round(s * 1.5 * height);
      for (let k = 0; k < row.length; k++) px(c.x + k + dx, top + j, green[row[k]]);
    });
  }

  function scene(f) {
    cacti.forEach((c, i) => cactus(c, i, f));
    pots.forEach(([light, base, dark], i) => {
      const x = 3 + i * 6;
      rect(x, 14, 5, 1, light);
      rect(x, 15, 5, 1, dark);
      rect(x, 16, 5, 3, base);
      rect(x, 16, 1, 3, light);
      rect(x + 4, 16, 1, 3, dark);
      rect(x + 1, 19, 3, 1, dark);
    });
    // 木のトレイ
    rect(3, 20, 17, 1, "#d89850");
    for (let x = 5; x < 19; x += 5) px(x, 20, "#f4bc74");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return deco_mini_cactus_pot_8bit;
},
function(){
const deco_aroma_diffuser_8bit = (() => {
  // リードディフューザー　12fps・48コマ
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
  // 下地に重なる部分は濃い縁で区切る
  function over(x, y, rows, pal) {
    const cells = [];
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (pal[row[i]]) cells.push([x + i, y + j, pal[row[i]]]);
    });
    for (const [cx, cy] of cells) {
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        if (g[(cy + dy) * S + cx + dx]) g[(cy + dy) * S + cx + dx] = K;
      }
    }
    for (const [cx, cy, c] of cells) px(cx, cy, c);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  // 扇状に広がる5本の木製スティック
  const sticks = [
    [[4, 5], [5, 6], [6, 7], [7, 8], [8, 9], [9, 10]],
    [[7, 4], [8, 5], [8, 6], [9, 7], [9, 8], [10, 9], [10, 10]],
    [[12, 3], [12, 4], [12, 5], [12, 6], [12, 7], [12, 8], [12, 9], [12, 10]],
    [[16, 4], [15, 5], [15, 6], [14, 7], [14, 8], [13, 9], [13, 10]],
    [[19, 5], [18, 6], [17, 7], [16, 8], [15, 9], [14, 10]]
  ];

  function scene(f) {
    sticks.forEach((s, i) => {
      s.forEach(([x, y], j) => px(x, y, j === 0 ? "#8a4c1c" : i % 2 ? "#c4803c" : "#eab064"));
    });
    // 金の口金とガラスの首
    rect(9, 10, 6, 1, "#ffd428");
    rect(13, 10, 2, 1, "#c8880c");
    rect(10, 11, 4, 1, "#e0f4ff");

    // 丸いガラス瓶と琥珀色のオイル
    [[8, 15], [7, 16], [6, 17], [6, 17], [6, 17], [6, 17], [6, 17], [7, 16], [8, 15]].forEach(([a, b], j) => {
      const y = 12 + j;
      for (let x = a; x <= b; x++) {
        let c = x >= b - 1 ? "#a8d4f0" : "#dcf2ff";
        if (y === 15) c = (x + Math.floor(f / 3)) % 6 < 2 ? "#fff6c8" : "#ffe08c";
        if (y > 15) c = x >= b - 1 ? "#e08c14" : y >= 19 ? "#f0a020" : "#ffc240";
        px(x, y, c);
      }
    });
    // ガラスの反射
    rect(8, 13, 1, 2, "#ffffff");
    rect(7, 16, 1, 3, "#fff0b8");
    px(8, 19, "#fff0b8");
    // オイルの中をのぼる小さな泡
    const rise = f % 24;
    px(11 + (rise > 12 ? 1 : 0), 19 - Math.floor(rise / 7), "#fff2b4");
    px(15, 18 - Math.floor(((f + 12) % 24) / 9), "#ffe490");

    // ピンクのリボン
    over(9, 11, [
      "PP..PP",
      "PHppHP",
      "P.pp.P"
    ], { P: "#ff6c98", H: "#ffb4cc", p: "#d83c6c" });

    // スティック先から昇る香りの光粒
    [[4, 5], [7, 4], [12, 3], [16, 4], [19, 5]].forEach(([tx, ty], i) => {
      const p = (f + i * 11) % 24;
      if (p >= 20) return;
      const x = tx + Math.round(Math.sin((p + i * 3) * Math.PI / 8));
      const y = Math.max(1, ty - 2 - Math.floor(p / 10));
      const c = p < 7 ? "#f8488c" : p < 14 ? "#9460f0" : "#f09800";
      post.push([x, y, c]);
      if (p >= 4 && p < 11 && y > 1) {
        post.push([x - 1, y, "#ffa0d0"], [x + 1, y, "#ffa0d0"], [x, y - 1, "#ffa0d0"]);
      }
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
return deco_aroma_diffuser_8bit;
}
]);
