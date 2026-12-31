window.pixelBatch("8771-8bit",[
function(){
const gui_auction_gavel_btn_8bit = (() => {
  // 競売の入札ボタン　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, t, c) {
    if (t < 0 || t > 7) return;
    dot(x, y, c);
    if (t > 1 && t < 6) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
  // 暗色の輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  const t = f % 24;
  const hit = t >= 10 && t < 15;
  // 琥珀色の丸角ボタン枠
  rect(4, 3, 16, 18, "#f8a41c");
  rect(3, 4, 18, 16, "#f8a41c");
  rect(4, 3, 16, 1, "#ffe478");
  rect(3, 4, 1, 15, "#ffd048");
  rect(4, 20, 16, 1, "#a85408");
  rect(20, 5, 1, 15, "#c86c0c");
  rect(5, 5, 14, 14, "#7c2028");
  rect(5, 5, 14, 2, "#541420");
  // 打ち台
  rect(5, 17, 9, 2, "#d88434");
  rect(5, 17, 9, 1, "#ffb860");
  // 振り下ろす木槌
  const up = hit ? 0 : (t < 6 || t > 20 ? 4 : 2);
  const y = 9 - up;
  line(11, y + 3, 17, y + 7, "#ffc078");
  line(11, y + 4, 16, y + 8, "#c87430");
  art(6, y, [
    "FFFFFF",
    "DDDDDD",
    ".FCCD.",
    ".YYYY.",
    ".FCCD.",
    ".FCCD.",
    "FFFFFF",
    "DDDDDD"
  ], { F: "#ffcc80", C: "#d87c34", D: "#8a4414", Y: "#ffd830" });
  if (hit) { px(5, 15, "#ffffff"); px(5, 12, "#ffffff"); px(13, 16, "#ffffff"); px(13, 8, "#ffffff"); }
  // 弾む二枚の金貨
  function coin(x, y) {
    art(x, y, [
      ".YYY.",
      "YHHoY",
      "YHoyY",
      "YoyyY",
      ".YYY."
    ], { Y: "#ffd830", H: "#fff8b0", o: "#f0a814", y: "#c87404" });
  }
  const j1 = t >= 12 && t < 20 ? Math.round(2 * Math.sin((t - 12) * Math.PI / 8)) : 0;
  const j2 = t >= 15 && t < 23 ? Math.round(2 * Math.sin((t - 15) * Math.PI / 8)) : 0;
  coin(14, 7 - j2);
  coin(14, 14 - j1);
  spark(17, 6, t - 14, "#fff29a");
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
return gui_auction_gavel_btn_8bit;
},
function(){
const veh_dutch_tjalk_sailboat_8bit = (() => {
  // オランダの運河帆船　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 暗色の輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  const w = Math.round(0.5 + Math.sin(f * Math.PI / 12) * 0.5);
  // 帆柱と旗
  rect(10, 3, 1, 13, "#7a421c");
  const fl = f % 12 < 6 ? 0 : 1;
  rect(11, 3, 3, 1, "#f02838"); rect(11 + fl, 4, 3, 1, "#ffffff"); rect(11, 5, 3, 1, "#1c5cd0");
  // 風をはらむ赤茶の大帆
  for (let y = 6; y <= 13; y++) {
    const left = 10;
    const right = 12 + Math.round((y - 5) * 0.65) + (y > 7 && y < 13 ? w : 0);
    for (let x = left + 1; x <= right; x++) {
      px(x, y, x >= right - 1 ? "#8c2818" : (x - left) % 3 === 0 ? "#a83820" : "#d85830");
    }
    px(11, y, "#f8884c");
  }
  line(10, 6, 14, 6, "#7a421c");
  line(10, 14, 19, 14, "#7a421c");
  // 前帆
  for (let y = 6; y <= 13; y++) {
    const x = 9 - Math.round((y - 6) * 0.8) - (y > 8 && y < 12 ? w : 0);
    for (let i = x; i <= 9; i++) px(i, y, i <= x + 1 ? "#f08c50" : "#c04c28");
  }
  // 丸い船体
  rect(16, 14, 3, 2, "#2c9450");
  rect(3, 16, 18, 1, "#ffc040");
  rect(3, 17, 18, 1, "#c87428");
  rect(4, 18, 16, 1, "#8c4818");
  rect(5, 19, 14, 1, "#6a3010");
  rect(3, 15, 2, 2, "#ffc040"); rect(19, 15, 2, 2, "#ffc040");
  px(6, 17, "#ffffff"); px(17, 17, "#ffffff");
  // 黒い雫型の横流れ止め板
  art(10, 15, [
    ".KK.",
    ".Kg.",
    "KKgK",
    "KKKK",
    "KKKK",
    ".KK."
  ], { K: "#38304c", g: "#8a80ac" });
  px(11, 15, "#ffd030");
  // 穏やかな波
  const s = Math.floor(f / 4) % 6;
  for (let x = 3; x <= 20; x++) {
    if (x >= 10 && x <= 13) continue;
    const c = (x + s) % 6;
    px(x, 20, c < 2 ? "#c8f4ff" : "#2a90e8");
    if (c > 2) px(x, 21, "#1466b8");
    if (c < 2) px(x, 19, "#58b8f4");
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
return veh_dutch_tjalk_sailboat_8bit;
},
function(){
const bld_swiss_salt_graduation_tower_8bit = (() => {
  // 木造の製塩塔　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  // 暗色の輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  // 屋根
  rect(7, 3, 10, 1, "#f08850");
  rect(5, 4, 14, 1, "#d85c30");
  rect(4, 5, 16, 1, "#a83820");
  // 小枝を積んだ壁
  rect(5, 6, 14, 13, "#8a5428");
  for (let y = 6; y < 19; y++) {
    for (let x = 5; x < 19; x++) {
      const h = (x * 7 + y * 13 + x * y * 3) % 11;
      if (h < 3) px(x, y, "#5a3014");
      else if (h > 8) px(x, y, "#c08440");
    }
  }
  // 木骨組み
  [4, 11, 19].forEach((x) => rect(x, 6, 1, 14, "#f0a850"));
  px(12, 8, "#a86024");
  rect(4, 12, 16, 1, "#f0a850");
  rect(4, 6, 16, 1, "#ffcc78");
  // 塩水を受ける水槽
  rect(3, 19, 18, 1, "#ffc870");
  rect(3, 20, 18, 2, "#b86c2c");
  rect(5, 19, 14, 1, "#8cdcff");
  // 伝い落ちる塩水
  [[6, 0], [9, 5], [14, 2], [17, 8], [8, 9], [15, 11]].forEach(([x, p]) => {
    const y = 7 + ((Math.floor(f / 2) + p) % 12);
    px(x, y, "#ffffff");
    if (y > 7) px(x, y - 1, "#8cdcff");
  });
  // 白い霧
  const m = Math.round(Math.sin(f * Math.PI / 24) * 1);
  art(4 + m, 16, [".WW..", "WWWWs", ".sss."], { W: "#ffffff", s: "#b8dcf4" });
  art(15 - m, 14, ["..WW.", "sWWWW", ".sss."], { W: "#ffffff", s: "#b8dcf4" });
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
return bld_swiss_salt_graduation_tower_8bit;
},
function(){
const eq_cloud_feather_boots_8bit = (() => {
  // 空駆けの白靴　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, t, c) {
    if (t < 0 || t > 7) return;
    dot(x, y, c);
    if (t > 1 && t < 6) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
  // 暗色の輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  const by = Math.round(Math.sin(f * Math.PI / 12));
  const pal = { W: "#ffffff", w: "#c8d8fc", B: "#40b0f8", b: "#1868b8", K: "#251728", Y: "#ffd030" };
  // 奥の靴
  art(3, 3 - by, [
    ".....BBBBB",
    ".....bbbbb",
    ".....wSwSw",
    ".....wwSww",
    "...wwwSwSw",
    ".Bwwwwwwww",
    "BBBBBBBBBB",
    "bbbbbbbbbb"
  ], { w: "#c4d6fc", S: "#2c6cb8", B: "#2c88d8", b: "#145090" });
  // 手前の靴
  art(5, 9 + by, [
    "....BBBBBB",
    "....bbbbbb",
    "....WKWKWw",
    "....WWKWWw",
    "...WWKWKWw",
    ".BWWWWWWWw",
    "BBBWWWWWww",
    "BBBBBBBBBB",
    ".bbbbbbbb."
  ], pal);
  px(10, 9 + by, "#ffd030"); px(11, 9 + by, "#ffd030");
  // 踵の銀翼
  const flap = f % 12 < 6 ? 0 : 1;
  const wing = flap ? [
    "....WWW",
    "..WWWwS",
    "WWwWwS.",
    "WwwSS..",
    "SSS...."
  ] : [
    ".......",
    "...WWWW",
    "WWWwwwS",
    "WwWwSS.",
    "SSSS..."
  ];
  art(14, 10 + by, wing, { W: "#ffffff", w: "#b8c4ec", S: "#7884b8" });
  // ふわふわの綿雲
  const c = f % 24 < 12 ? 0 : 1;
  art(13 + c, 16 + by, [
    "..WW...",
    "WWWWWW.",
    "sWWsWWW",
    ".ss.ss."
  ], { W: "#e8f8ff", s: "#80c0ec" });
  // 浮揚の風
  const p = Math.floor(f / 3) % 4;
  dot(3 + p, 17, "#3890d8"); dot(4 + p, 17, "#3890d8");
  dot(7 - p, 20, "#68b0ec"); dot(8 - p, 20, "#68b0ec");
  spark(3, 7, f - 8, "#2c8cdc");
  spark(19, 4, f - 30, "#f0a000");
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
return eq_cloud_feather_boots_8bit;
},
function(){
const nat_milkweed_pod_fluff_8bit = (() => {
  // トウワタの実と綿毛　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, t, c) {
    if (t < 0 || t > 7) return;
    dot(x, y, c);
    if (t > 1 && t < 6) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
  // 暗色の輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  // 茎と葉
  line(3, 21, 7, 17, "#3c8c2c");
  art(3, 14, ["LL...", "LLGG.", ".GGG.", "...G."], { L: "#84d848", G: "#3c9c30" });
  // 裂けた緑の鞘
  art(5, 6, [
    "...............g",
    "..............gG",
    "............ggGD",
    "..........gg.GGD",
    "........gg..LGDD",
    "......gg...LGGD.",
    "....gg....LGGD..",
    "...gg...LLGGD...",
    "..gG..LLLGGD....",
    "..GGLLLGGGDD....",
    "..GLGGGGDD......",
    "...DDDDD........"
  ], { g: "#a8ec60", L: "#8cdc48", G: "#48a832", D: "#1c6c28" });
  // あふれる銀白の綿毛
  const b = f % 24 < 12 ? 0 : 1;
  oval(11, 11, 4, 3.4, "#ffffff");
  oval(14.5, 8.5, 3, 2.6, "#ffffff");
  oval(8.5, 13.5, 2.6, 2.2, "#ffffff");
  oval(9, 8 - b, 2.6, 2.4, "#ffffff");
  [[9, 12], [10, 13], [13, 11], [14, 10], [11, 9], [16, 9], [9, 9], [8, 15]].forEach(([x, y]) => px(x, y, "#c0c8e4"));
  // 茶色の種
  [[10, 11], [13, 8], [12, 13]].forEach(([x, y]) => {
    px(x, y, "#c87c34"); px(x + 1, y, "#8a4818"); px(x, y + 1, "#8a4818");
  });
  // 風に飛び立つ綿毛
  for (let k = 0; k < 2; k++) {
    const t = (f + k * 24) % 48;
    const x = Math.round((k ? 10 : 8) - t / 8);
    const y = Math.round((k ? 6 : 8) - t / (k ? 12 : 9));
    if (t < 40) {
      dot(x, y, "#ffffff");
      dot(x - 1, y - 1, "#8c94c4"); dot(x + 1, y - 1, "#8c94c4"); dot(x, y - 1, "#c0c8e4");
      dot(x - 1, y, "#c0c8e4"); dot(x + 1, y, "#c0c8e4");
      dot(x, y + 1, "#8a4818");
    }
  }
  spark(17, 4, f - 10, "#7c8cd0");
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
return nat_milkweed_pod_fluff_8bit;
},
function(){
const mon_mosaic_tile_gecko_8bit = (() => {
  // 青白タイルの体を持つ壁這いのタイルヤモリ　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], top = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  // 輪郭より手前に置く光や湯気
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) top.push([x, y, c]);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function spark(f, at, x, y, c) {
    const a = (f - at + N) % N;
    if (a >= 9) return;
    dot(x, y, "#ffffff");
    if (a > 1 && a < 7) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }

  function scene(f, t) {
    const pal = { b: "#2a62c8", B: "#1c3f94", w: "#f2f8ff", c: "#9fd4ff", Y: "#ffc93c", E: K, H: "#ffffff" };
    const body = [
      ".....bbbbb.....",
      ".YHbbwwwwwbbHY.",
      ".YEbbwwBwwbbEY.",
      "..bbwwBYBwwbb..",
      "....bbwBwbb....",
      "cb...bwwwb...bc",
      ".bbb.wwBww.bbb.",
      "...bbwBYBwbb...",
      ".....BwBwB.....",
      ".....wBYBw.....",
      "...bbBwBwBbb...",
      ".bbb.bwBwb.bbb.",
      "cb....bbb....bc"
    ];
    const wag = Math.round(Math.sin(t * 3));
    const tail = [
      ".......bB......",
      ".......bwb.....",
      "........bBbbbb.",
      ".........bb..bb",
      "..........bwbb."
    ];
    tail.forEach((row, j) => art(4 + (j > 1 ? wag : 0), 15 + j, [row], pal));
    art(4, 2, body, pal);
    // タイルの青が順にきらめく
    for (let y = 4; y < 20; y++) {
      for (let x = 7; x < 16; x++) {
        const c = g[y * S + x];
        if ((c === pal.B || c === pal.Y) && (f - x - y * 2 + 96) % 24 < 4) px(x, y, c === pal.Y ? "#fff6b0" : "#48d8ff");
      }
    }
    if (f >= 40 && f < 43) { px(6, 2, pal.b); px(16, 2, pal.b); }
    spark(f, 6, 3, 17, "#48b8ff");
    spark(f, 28, 20, 11, "#48b8ff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    top = [];
    scene(f, f / N * Math.PI * 2);
    const out = g.slice();
    for (let i = S; i < S * S - S; i++) {
      if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of top) out[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return mon_mosaic_tile_gecko_8bit;
},
function(){
const char_ice_harvester_saw_8bit = (() => {
  // 長い氷のこぎりで凍湖から氷を切り出す氷切り職人　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], top = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  // 輪郭より手前に置く光や湯気
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) top.push([x, y, c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 重なる部品の境目にも暗い輪郭を入れる
  function part(fn) {
    const under = g;
    const layer = g = new Array(S * S).fill("");
    fn();
    g = under;
    for (let i = S; i < S * S - S; i++) {
      if (!layer[i] && g[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) g[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) g[i] = layer[i];
  }

  function scene(f, t) {
    const d = Math.round(Math.sin(t * 3) * 1.4);
    // 角氷
    part(() => {
      rect(3, 14, 7, 7, "#8fd4f4");
      rect(3, 14, 7, 2, "#e4f8ff");
      rect(8, 16, 2, 5, "#4f9ed4");
      line(4, 19, 6, 17, "#ffffff");
      px(4, 17, "#ffffff");
    });
    // 脚と長靴
    part(() => {
      rect(13, 17, 3, 3, "#34406c"); rect(17, 17, 3, 3, "#34406c");
      rect(12, 20, 4, 2, "#7a4420"); rect(17, 20, 4, 2, "#7a4420");
    });
    // 赤い防寒コート
    part(() => {
      art(12, 10, [
        "..RRRRR.",
        ".RRRRRRr",
        "RRRRRRRr",
        "RRRRRRRr",
        "kkkYkkkk",
        "RRRRRRRr",
        "WWWWWWWw"
      ], { R: "#d8323a", r: "#9a1830", W: "#fff4e4", w: "#d8bca8", k: "#5a2a1c", Y: "#ffd04a" });
    });
    // 顔・ひげ・毛糸帽
    part(() => {
      art(12, 3, [
        "...TWWT.",
        "..TTtTTT",
        ".WWWWWWW",
        ".SSSSSBB",
        ".KSSKSBB",
        "SSSSSSBB",
        ".BBBBBB.",
        "..BBBB.."
      ], { W: "#f4f0ff", T: "#1fa098", t: "#7adcc8", S: "#ffc69a", K: K, B: "#8a4a24" });
      px(13, 8, "#f08870");
    });
    // 長い氷鋸
    part(() => {
      line(11 + d, 10 - d, 6 + d, 18 - d, "#ffffff");
      line(12 + d, 11 - d, 7 + d, 19 - d, "#7888a8");
      for (let k = 1; k < 6; k += 2) px(5 + d + k, 18 - d - k * 1.6, "#d4e0f4");
      line(9 + d, 7 - d, 13 + d, 10 - d, "#c8883c");
    });
    part(() => {
      line(16, 12, 12 + d, 10 - d, "#d8323a");
      rect(11 + d, 8 - d, 2, 2, "#2e5a80");
    });
    for (let i = 0; i < 4; i++) {
      const a = (f + i * 3) % 12;
      if (a > 8) continue;
      const s = i % 2 ? 1 : -1;
      dot(6 + s * (1 + a * 0.45), 14 - Math.sin(a / 8 * Math.PI) * (2 + i % 3), a < 4 ? "#4fb0e8" : "#9fdcff");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    top = [];
    scene(f, f / N * Math.PI * 2);
    const out = g.slice();
    for (let i = S; i < S * S - S; i++) {
      if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of top) out[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return char_ice_harvester_saw_8bit;
},
function(){
const tool_leather_edge_creaser_8bit = (() => {
  // 革の縁へ美しい飾り溝を引く熱した真鍮念引き　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], top = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  // 輪郭より手前に置く光や湯気
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) top.push([x, y, c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        const p = (x - cx) / (rx + 0.2), q = (y - cy) / (ry + 0.2);
        if (p * p + q * q <= 1) px(x, y, c);
      }
    }
  }
  // 重なる部品の境目にも暗い輪郭を入れる
  function part(fn) {
    const under = g;
    const layer = g = new Array(S * S).fill("");
    fn();
    g = under;
    for (let i = S; i < S * S - S; i++) {
      if (!layer[i] && g[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) g[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) g[i] = layer[i];
  }
  function spark(f, at, x, y, c) {
    const a = (f - at + N) % N;
    if (a >= 9) return;
    dot(x, y, "#ffffff");
    if (a > 1 && a < 7) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }

  function scene(f, t) {
    const dx = Math.round(Math.sin(t) * 2);
    // 革の帯とできた飾り溝
    part(() => {
      rect(3, 17, 18, 2, "#d8853c");
      rect(3, 19, 18, 2, "#a0521e");
      line(3, 17, 20, 17, "#f8b46a");
      for (let x = 4; x < 20; x += 3) px(x, 20, "#ffe6bc");
      line(3, 18, 7 + dx, 18, "#5e2a10");
    });
    // 木の柄
    part(() => {
      ell(17 + dx, 5, 3, 3, "#8a4a22");
      line(14 + dx, 7, 16 + dx, 5, "#8a4a22");
      line(15 + dx, 8, 17 + dx, 6, "#8a4a22");
      line(14 + dx, 8, 16 + dx, 6, "#8a4a22");
      px(16 + dx, 3, "#e8a860"); px(17 + dx, 3, "#e8a860"); px(15 + dx, 4, "#c47c3c"); px(16 + dx, 4, "#c47c3c");
      px(19 + dx, 6, "#5a2a14"); px(18 + dx, 7, "#5a2a14"); px(17 + dx, 8, "#5a2a14");
    });
    // 真鍮の口金と二股の先
    part(() => {
      line(12 + dx, 9, 13 + dx, 10, "#ffe27a");
      line(13 + dx, 8, 14 + dx, 9, "#c88a18");
      line(12 + dx, 10, 8 + dx, 14, "#ffd040");
      line(13 + dx, 11, 10 + dx, 14, "#c88a18");
      art(5 + dx, 14, [
        "..YYy",
        ".YYYy",
        "YY.Yy",
        "Y...y"
      ], { Y: "#ffd040", y: "#b47810" });
    });
    if (f % 24 < 12) { dot(5 + dx, 17, "#fff6b0"); dot(9 + dx, 17, "#fff6b0"); }
    for (let i = 0; i < 2; i++) {
      const a = (f + i * 12) % 24;
      if (a < 17) dot(6 + dx + i * 2 + Math.round(Math.sin(a * 0.6)), 13 - a * 0.45, a < 9 ? "#ff8a24" : "#ffb860");
    }
    spark(f, 10, 9 + dx, 6, "#ffb020");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    top = [];
    scene(f, f / N * Math.PI * 2);
    const out = g.slice();
    for (let i = S; i < S * S - S; i++) {
      if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of top) out[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return tool_leather_edge_creaser_8bit;
},
function(){
const ui_sticky_drawer_slide_8bit = (() => {
  // 画面の右端からすっと引き出すドロワーUI　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], top = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  // 輪郭より手前に置く光や湯気
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) top.push([x, y, c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  // 重なる部品の境目にも暗い輪郭を入れる
  function part(fn) {
    const under = g;
    const layer = g = new Array(S * S).fill("");
    fn();
    g = under;
    for (let i = S; i < S * S - S; i++) {
      if (!layer[i] && g[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) g[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) g[i] = layer[i];
  }

  function scene(f, t) {
    const ease = v => { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v); };
    const open = f < 24 ? ease((f - 4) / 12) : 1 - ease((f - 32) / 12);
    const edge = Math.round(18 - open * 9);
    const dim = open > 0.5;
    // 丸角の画面枠
    art(3, 4, [
      ".HHHHHHHHHHHHHHHH.",
      "HHHHHHHHHHHHHHHHHH",
      "HHHHHHHHHHHHHHHHHH"
    ], { H: "#c4d0ea" });
    rect(3, 7, 18, 12, dim ? "#d4daea" : "#ffffff");
    rect(4, 19, 16, 1, dim ? "#d4daea" : "#ffffff");
    px(5, 5, "#ff5a66"); px(7, 5, "#ffc030"); px(9, 5, "#38c060");
    rect(3, 7, 18, 1, "#7c8ab4");
    const pale = dim ? "#a8b2cc" : "#b4c4e8";
    rect(5, 9, 9, 3, pale);
    rect(5, 14, 4, 4, pale); rect(10, 14, 4, 4, pale);
    // 右から滑り出す青いパネル
    part(() => {
      rect(edge, 8, 21 - edge, 12, "#2474e8");
      rect(edge, 8, 1, 12, "#6cb4ff");
      rect(edge + 1, 8, 21 - edge, 2, "#1450b8");
      for (let i = 0; i < 3; i++) {
        const y = 11 + i * 3;
        const hot = f >= 18 && f < 30 && Math.floor((f - 18) / 4) === i;
        rect(edge + 2, y, 2, 2, ["#ffd850", "#70f0b8", "#ff9cc0"][i]);
        rect(edge + 5, y, 6 - i, 1, hot ? "#ffe870" : "#ffffff");
        rect(edge + 5, y + 1, 4, 1, "#8cc4ff");
      }
    });
    if (f > 4 && f < 16) { dot(edge - 3, 11, "#3090ff"); dot(edge - 2, 11, "#3090ff"); dot(edge - 4, 14, "#3090ff"); dot(edge - 3, 14, "#3090ff"); }
    if (f > 32 && f < 44) { dot(edge - 3, 11, "#7090c0"); dot(edge - 3, 16, "#7090c0"); }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    top = [];
    scene(f, f / N * Math.PI * 2);
    const out = g.slice();
    for (let i = S; i < S * S - S; i++) {
      if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of top) out[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return ui_sticky_drawer_slide_8bit;
},
function(){
const ani_rosy_maple_moth_8bit = (() => {
  // 苺ピンクとレモン黄のふわふわモモイロヤママユ　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], top = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  // 輪郭より手前に置く光や湯気
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) top.push([x, y, c]);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  // 重なる部品の境目にも暗い輪郭を入れる
  function part(fn) {
    const under = g;
    const layer = g = new Array(S * S).fill("");
    fn();
    g = under;
    for (let i = S; i < S * S - S; i++) {
      if (!layer[i] && g[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) g[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) g[i] = layer[i];
  }
  function spark(f, at, x, y, c) {
    const a = (f - at + N) % N;
    if (a >= 9) return;
    dot(x, y, "#ffffff");
    if (a > 1 && a < 7) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }

  function scene(f, t) {
    const beat = (1 - Math.cos(t * 4)) / 2;
    const k = 1 - beat * 0.3;
    const lift = Math.round(beat * 2);
    const bob = Math.round(Math.sin(t * 2) * 0.6);
    const pal = { p: "#e0347c", P: "#ff80b4", Y: "#ffe040", L: "#fff6a0" };
    const wing = [
      "pp......",
      "pPPp....",
      "pPPPPp..",
      ".pPYYYPp",
      ".pYYLLYY",
      "..pYYYYp",
      "..pPPPp.",
      ".pPPPPp.",
      ".pPPPp..",
      "..pPp..."
    ];
    for (const s of [-1, 1]) {
      part(() => {
        wing.forEach((row, j) => {
          for (let i = 0; i < 9; i++) {
            const src = Math.round(8 - (8 - i) / k);
            if (src < 0) continue;
            const c = pal[row[Math.min(7, src)]];
            const y = 6 + j + bob - (i < 4 && j < 5 ? lift : 0) + (i < 4 && j > 6 ? -Math.round(beat) : 0);
            px(s < 0 ? 3 + i : 20 - i, y, c);
          }
        });
      });
    }
    // 触角
    for (const [x, y] of [[10, 7], [9, 6], [9, 5], [8, 4], [7, 4]]) {
      px(x, y + bob, "#e0347c");
      px(23 - x, y + bob, "#e0347c");
    }
    // ふわふわの胴と顔
    part(() => {
      art(8, 8, [
        "..LLLL..",
        ".LLLLLL.",
        "LLLLLLLL",
        "LEHLLEHL",
        "LEELLEEL",
        "PPLooLPP",
        ".LLLLLL.",
        "..YYYY..",
        ".YoooYY.",
        ".YYYYYY.",
        "..YooY..",
        "...YY..."
      ].map((r, j) => j === 5 ? "PLLooLLP" : r), { L: "#fff27a", Y: "#ffd830", o: "#d88a18", E: K, H: "#ffffff", P: "#ff80a8" }, bob);
    });
    if (bob) { px(11, 20, "#ffd830"); px(12, 20, "#ffd830"); }
    spark(f, 5, 4, 19, "#ff5aa0");
    spark(f, 29, 19, 20, "#ffb020");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    top = [];
    scene(f, f / N * Math.PI * 2);
    const out = g.slice();
    for (let i = S; i < S * S - S; i++) {
      if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of top) out[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return ani_rosy_maple_moth_8bit;
}
]);
