window.pixelBatch("7881-8bit",[
function(){
const ui_game_combo_fever_gauge_8bit = (() => {
  // フィーバーゲージ　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  // 暗色の輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        const edge = !g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]);
        const c = g[i] || (edge ? K : "");
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
  const hues = ["#ff4060", "#ff8a20", "#ffe030", "#48d850", "#30c0f0", "#5868f0", "#b058e8"];
  // 角丸の金枠と虹の波
  rect(8, 9, 12, 7, "#f4b420");
  rect(20, 10, 1, 5, "#f4b420");
  rect(8, 9, 12, 1, "#ffe878");
  rect(8, 15, 12, 1, "#b87018");
  rect(9, 10, 11, 5, "#3a2040");
  for (let x = 9; x <= 18; x++) {
    for (let y = 11; y <= 13; y++) {
      const i = ((Math.floor((x - y * 0.5 - f / 2) / 1.5) % 7) + 7) % 7;
      px(x, y, hues[i]);
    }
    const w = Math.sin((x - f / 2) * Math.PI / 4);
    if (w > 0.6) px(x, 11, "#ffffff");
  }
  // 弾んで回る星
  const star = [
    ".....Y.....",
    "....YWY....",
    "....YWY....",
    "YYYYWYYYYYY",
    ".YWYYYYYYO.",
    "..YYKYKYO..",
    "..YYKYKYO..",
    "..YYYYYYO..",
    ".YYYOOOYYO.",
    ".YYO...OYO.",
    ".YO.....OO."
  ];
  const sw = f % 24 < 12 ? Math.max(0.35, Math.abs(Math.cos(f % 24 / 12 * Math.PI))) : 1;
  const hop = f % 24 < 12 ? Math.round(Math.sin(f % 24 / 12 * Math.PI) * 2) : 0;
  const col = { Y: "#ffd21c", W: "#fff6a0", O: "#e88a10", K: "#5a2c10" };
  const half = Math.round(5 * sw);
  for (let j = 0; j < star.length; j++) {
    for (let i = -half; i <= half; i++) {
      const c = col[star[j][Math.round(i / sw) + 5]];
      const x = 7 + i, y = 7 - hop + j;
      if (c) px(x, y, c);
    }
  }
  // 火花
  const p = f % 12;
  dot(12, 7 - (p >> 2), "#ff5030"); dot(16, 6 - (((p + 6) % 12) >> 2), "#ffa018");
  dot(19, 7 - (((p + 3) % 12) >> 2), "#ff4888");
  dot(13, 18 + (p >> 3), "#30b0f0"); dot(17, 18 + (((p + 6) % 12) >> 3), "#b058e8");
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
return ui_game_combo_fever_gauge_8bit;
},
function(){
const pedicab_canopy_cycle_8bit = (() => {
  // 日除け付き観光三輪タクシー　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function disc(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1.05) px(x, y, typeof c === "string" ? c : c(x, y, u, v));
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  // 暗色の輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        const edge = !g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]);
        const c = g[i] || (edge ? K : "");
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
  const tire = "#4a4660", rim = "#cfd8ea", teal = "#1fb4a8", red = "#e8383c", cream = "#fff6e4";
  // 支柱と座席
  line(12, 7, 12, 14, "#a8b4cc"); line(19, 7, 19, 14, "#a8b4cc");
  rect(17, 10, 2, 4, "#d0343c"); rect(17, 10, 1, 4, "#ff6a5c");
  rect(12, 13, 7, 2, "#f0a040"); rect(12, 15, 8, 1, "#b0602c");
  // 車輪
  const phase = Math.floor(f / 3) % 4;
  const spokes = [[1, 0], [1, 1], [0, 1], [-1, 1]];
  for (const cx of [6, 17]) {
    disc(cx, 17, 3.4, 3.4, tire);
    disc(cx, 17, 2.3, 2.3, "#f0f4ff");
    const [dx, dy] = spokes[phase];
    for (let k = -2; k <= 2; k++) {
      if (Math.abs(dx * k) + Math.abs(dy * k) <= 3) px(cx + dx * k, 17 + dy * k, "#8884a4");
    }
    px(cx, 17, "#ffd040");
  }
  // 車体とハンドル
  line(6, 17, 8, 11, teal); line(8, 13, 11, 17, teal); line(11, 17, 17, 15, teal); line(8, 13, 13, 15, teal);
  line(6, 10, 9, 10, "#251728"); px(5, 11, "#ffd040");
  rect(9, 12, 3, 1, "#7a3a28");
  const pd = [[1, 0], [0, 1], [-1, 0], [0, -1]][phase];
  px(11, 17, "#ffd040"); px(11 + pd[0], 18 + pd[1], "#e8e8f4");
  // 紅白の屋根と揺れる房飾り
  const top = [[13, 18], [11, 20], [10, 21], [10, 21]];
  top.forEach(([a, b], j) => {
    for (let x = a; x <= b; x++) px(x, 3 + j, Math.floor((x - 10) / 2) % 2 ? cream : red);
  });
  const flap = Math.floor(f / 6) % 2;
  for (let x = 10; x <= 21; x++) {
    if ((x + flap) % 2 === 0) px(x, 7, Math.floor((x - 10) / 2) % 2 ? cream : red);
  }
  px(15, 2, "#ffd040"); px(16, 2, "#ff8a30"); px(17, flap ? 2 : 3, "#ff8a30");
  const p = f % 12;
  dot(2, 19 - (p >> 2), "#b8a898"); if (p > 5) dot(3, 15 - (p >> 3), "#d0c4b4");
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
return pedicab_canopy_cycle_8bit;
},
function(){
const cider_press_orchard_barn_8bit = (() => {
  // 果樹園のサイダー小屋　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  // 暗色の輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        const edge = !g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]);
        const c = g[i] || (edge ? K : "");
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
  // 煙突と湯気
  rect(16, 5, 2, 4, "#a8a0ac"); rect(16, 5, 2, 1, "#d8d0d8");
  for (let j = 0; j < 3; j++) {
    const p = (f + j * 8) % 24;
    const x = 17 + Math.round(Math.sin(p / 4) * 1) + (p > 14 ? 1 : 0);
    const y = 4 - Math.floor(p / 8);
    if (p < 20) { dot(x, y, "#b8b0c8"); if (p > 8) dot(x + 1, y, "#d0cadc"); }
  }
  // 納屋
  for (let j = 0; j < 7; j++) {
    const a = Math.max(2, 9 - j * 1.4 | 0), b = 21 - a;
    for (let x = a; x <= b; x++) px(x, 4 + j, (j % 2 && (x + j) % 3 === 0) ? "#7a2830" : j > 4 ? "#8c3434" : "#c0503c");
  }
  rect(3, 11, 16, 9, "#c07a40");
  for (let x = 4; x < 19; x += 3) rect(x, 11, 1, 9, "#985a30");
  rect(3, 11, 16, 1, "#6a3824");
  // 丸窓
  rect(9, 7, 3, 3, "#f8d880"); px(10, 8, "#6a3824");
  // 木製プレス機
  rect(11, 12, 8, 8, "#4a2820");
  rect(11, 12, 1, 8, "#f0b860"); rect(18, 12, 1, 8, "#f0b860"); rect(11, 12, 8, 1, "#f0b860");
  const press = Math.round((1 - Math.cos(f / 48 * Math.PI * 2)) * 1);
  rect(14, 13, 2, 1 + press, "#c8d0e0"); rect(12, 14 + press, 6, 1, "#e8a050");
  rect(12, 17, 6, 2, "#b06830"); rect(12, 18, 6, 1, "#806078");
  px(15, 19, f % 12 < 8 ? "#ffb020" : "#4a2820");
  // 揺れる軒飾り
  const sw = Math.round(Math.sin(f / 24 * Math.PI * 2));
  px(5, 11, "#f8d880"); px(5 + sw, 12, "#ffd040"); px(5 + sw, 13, "#ff9a28");
  // りんご籠
  for (const [x, y] of [[3, 14], [6, 14], [4, 13]]) {
    rect(x, y, 3, 2, "#e83040"); px(x, y, "#ff9090"); px(x + 2, y + 1, "#a01830");
  }
  px(5, 12, "#48a838");
  rect(2, 16, 8, 4, "#e0a860");
  for (let x = 2; x < 10; x++) { px(x, 17 + (x % 2), "#a06c34"); }
  rect(2, 16, 8, 1, "#f8d090");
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
return cider_press_orchard_barn_8bit;
},
function(){
const celestial_compass_pauldrons_8bit = (() => {
  // 星海騎士の肩当て　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, r, c) {
    dot(x, y, c);
    if (r) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
  // 暗色の輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        const edge = !g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]);
        const c = g[i] || (edge ? K : "");
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
  const plate = [
    "...WWW.",
    ".WWBBBW",
    "WBBWBBW",
    "BBWWWBW",
    "BBBWBbW",
    "WWWWWWs",
    "BBBBb..",
    "WWWs...",
    "BBb....",
    "Ws....."
  ];
  const col = { W: "#e8f0ff", s: "#9aa8cc", B: "#2e4cb0", b: "#1a2868" };
  plate.forEach((row, j) => {
    for (let i = 0; i < row.length; i++) {
      if (!col[row[i]]) continue;
      px(3 + i, 9 + j, col[row[i]]);
      px(20 - i, 9 + j, col[row[i]]);
    }
  });
  px(4, 11, "#8ab4ff"); px(19, 11, "#8ab4ff");
  // 中央の方位星
  const big = f % 24 < 12 ? 1 : 0;
  const g2 = "#ffc820", gl = "#fff4a0";
  rect(11, 4 - big, 2, 6 + big * 2, g2);
  rect(9 - big, 6, 6 + big * 2, 2, g2);
  px(10, 5, g2); px(13, 5, g2); px(10, 8, g2); px(13, 8, g2);
  rect(11, 6, 2, 2, gl); px(11, 6, "#ffffff");
  // 星屑
  const stars = [[5, 5], [17, 19], [6, 19], [18, 4], [4, 4], [12, 16]];
  const k = Math.floor(f / 8);
  spark(stars[k][0], stars[k][1], f % 8 > 1 && f % 8 < 6 ? 1 : 0, "#58a8ff");
  const n = stars[(k + 3) % 6];
  if (f % 8 > 3) dot(n[0], n[1], "#f0b020");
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
return celestial_compass_pauldrons_8bit;
},
function(){
const night_blooming_jasmine_8bit = (() => {
  // 夜香木の小枝　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function disc(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1.05) px(x, y, typeof c === "string" ? c : c(x, y, u, v));
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  // 暗色の輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        const edge = !g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]);
        const c = g[i] || (edge ? K : "");
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
  const wood = "#8a5a34";
  line(3, 20, 7, 16, wood); line(7, 16, 11, 13, wood); line(11, 13, 15, 8, wood);
  line(11, 13, 16, 14, wood); line(9, 15, 7, 10, wood); line(3, 19, 8, 15, "#b07c48");
  const leaf = (cx, cy, rx, ry) => {
    disc(cx, cy, rx, ry, (x, y, u, v) => (u + v < -0.4 ? "#58b850" : u + v > 0.5 ? "#165238" : "#2a8444"));
    line(cx - rx * 0.5, cy + ry * 0.3, cx + rx * 0.5, cy - ry * 0.3, "#8cd468");
  };
  leaf(5.5, 14, 3, 2.3);
  leaf(12, 17.5, 3.2, 2.3);
  leaf(11.5, 8.5, 2.3, 3);
  leaf(18, 17, 2.4, 2);
  const flower = (x, y, p) => {
    const t = (f + p) % 48;
    const open = t >= 8 && t < 40 ? 2 : t >= 4 && t < 44 ? 1 : 0;
    px(x, y + 2, "#9cd060"); px(x, y + 1, "#b8e478");
    if (open === 2) {
      art(x - 2, y - 2, ["..F..", "..F..", "FFOFF", ".fOf.", ".f.f."], { F: "#f4ffc0", f: "#cdec80", O: "#ffc020" });
    } else if (open === 1) {
      art(x - 1, y - 1, [".F.", "FOF", ".f."], { F: "#f4ffc0", f: "#cdec80", O: "#ffc020" });
    } else {
      px(x, y, "#f4ffc0"); px(x, y - 1, "#cdec80");
    }
  };
  flower(16, 5, 8);
  flower(6, 6, 12);
  flower(18, 11, 16);
  // 香りの光粒
  [[11, 3], [3, 10], [20, 3], [15, 20]].forEach(([x, y], i) => {
    const t = (f + i * 12) % 24;
    if (t < 14) dot(x, y - (t >> 3), t < 7 ? "#c8b020" : "#80c030");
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
return night_blooming_jasmine_8bit;
},
function(){
const watchmaker_case_knife_8bit = (() => {
  // 時計師のこじ開け　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function disc(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1.05) px(x, y, typeof c === "string" ? c : c(x, y, u, v));
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, r, c) {
    dot(x, y, c);
    if (r) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
  // 暗色の輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        const edge = !g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]);
        const c = g[i] || (edge ? K : "");
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
  // 銀のへら刃
  for (let k = 0; k <= 14; k++) {
    const t = k / 14;
    const x = 11.5 + t * 6.2, y = 11.5 - t * 6.2;
    const r = 1.2 + Math.sin(t * Math.PI * 0.8) * 1.1;
    disc(x, y, r, r, (X, Y, u, v) => (u - v > 0.3 || u + v > 0.5 ? "#8c9cbc" : "#d4e0f4"));
  }
  line(12, 11, 18, 5, "#f0f6ff");
  // 赤い丸柄
  for (let k = 0; k <= 10; k++) {
    const t = k / 10;
    const x = 4.6 + t * 4.4, y = 18.4 - t * 4.4;
    const r = 2 + Math.sin(t * Math.PI * 0.85 + 0.3) * 0.7;
    disc(x, y, r, r, (X, Y, u, v) => (u + v > 0.5 ? "#a0142c" : "#e8303c"));
  }
  line(4, 17, 7, 14, "#ff9a90");
  // 真鍮の口金
  line(9, 12, 11, 14, "#ffd040"); line(10, 11, 12, 13, "#c88a1c"); line(10, 12, 11, 13, "#ffd040");
  px(9, 12, "#fff4a8");
  // 懐中時計
  rect(17, 12, 2, 2, "#e0a020");
  disc(17, 17, 3.7, 3.7, "#251728");
  disc(17, 17, 3, 3, (x, y, u, v) => (u + v > 0.4 ? "#c8841c" : "#ffcc38"));
  disc(17, 17, 1.8, 1.8, "#fffaf0");
  const h = [[0, -1], [1, 0], [0, 1], [-1, 0]][Math.floor(f / 12)];
  px(17, 17, "#251728"); px(17 + h[0], 17 + h[1], "#d02838");
  // 刃先を走る光
  const g = f % 24;
  if (g < 9) {
    const x = 11 + g, y = 12 - g;
    px(x, y, "#ffffff"); px(x + 1, y, "#ffffff"); px(x, y + 1, "#9ce8ff");
    if (g > 5) spark(19, 4, 1, "#40b8f0");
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
return watchmaker_case_knife_8bit;
},
function(){
const mon_marimo_moss_sprite_8bit = (() => {
  // マリモ妖精　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function disc(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1.05) px(x, y, typeof c === "string" ? c : c(x, y, u, v));
      }
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  // 暗色の輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        const edge = !g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]);
        const c = g[i] || (edge ? K : "");
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
  const bob = Math.round((1 - Math.cos(f / 24 * Math.PI * 2)) / 2);
  const cy = 13 - bob;
  disc(11.5, cy, 7, 6.8, (x, y, u, v) => {
    const n = (x * 7 + y * 11) % 9;
    if (u + v < -0.7) return n < 3 ? "#c4f068" : "#86d848";
    if (u + v > 0.75) return n < 3 ? "#2c7c38" : "#17562e";
    return n < 2 ? "#70c440" : n < 4 ? "#2e8c38" : "#48a83c";
  });
  disc(11.5, cy + 1, 5.6, 3.4, "#9ade50");
  // ふさふさの毛先
  for (let i = 0; i < 16; i++) {
    const a = i / 16 * Math.PI * 2;
    const len = (i + Math.floor(f / 6)) % 3 === 0 ? 0.5 : 0;
    px(11.5 + Math.cos(a) * (7.1 + len), cy + Math.sin(a) * (6.9 + len), i > 1 && i < 7 ? "#1f6a32" : "#4cac3c");
  }
  // 若葉
  const lw = f % 24 < 12 ? 0 : 1;
  art(11, cy - 10, ["..LL", ".LlL", "Ll..", "s..."], { L: "#a8e850", l: "#58b038", s: "#3c8830" });
  if (lw) px(15, cy - 10, "#a8e850");
  // 顔
  const blink = f >= 40 && f < 43;
  for (const x of [8, 14]) {
    if (blink) rect(x, cy, 2, 1, "#251728");
    else { rect(x, cy - 1, 2, 3, "#251728"); px(x, cy - 1, "#ffffff"); }
  }
  px(7, cy + 2, "#ff8c98"); px(8, cy + 2, "#ff8c98"); px(15, cy + 2, "#ff8c98"); px(16, cy + 2, "#ff8c98");
  rect(11, cy + 2, 2, 1, "#251728"); rect(11, cy + 3, 2, 1, "#f06080");
  // 酸素の泡
  const bubble = (x, y) => {
    dot(x, y - 1, "#3894d8"); dot(x - 1, y, "#3894d8"); dot(x + 1, y, "#3894d8"); dot(x, y + 1, "#3894d8");
    dot(x, y, "#e8fcff");
  };
  const r = Math.floor(f / 12) % 2;
  bubble(4, 6 - r); bubble(19, 10 + r); bubble(18, 19 - (f % 24 >> 3));
  dot(6, cy - 4, "#ffffff"); dot(17, cy + 4, "#d8f8ff"); dot(5, cy + 3, "#d8f8ff");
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
return mon_marimo_moss_sprite_8bit;
},
function(){
const bus_shelter_glass_bench_8bit = (() => {
  // ガラス屋根のバス待合　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  // 暗色の輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        const edge = !g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]);
        const c = g[i] || (edge ? K : "");
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
  const steel = "#2458b8", hi = "#64a0f0";
  // ガラス面
  rect(5, 7, 9, 8, "#b4e4f8");
  rect(5, 12, 9, 3, "#94d0ec");
  line(6, 11, 9, 8, "#ffffff"); line(8, 12, 11, 9, "#e8faff");
  rect(9, 7, 1, 8, steel);
  // 支柱
  rect(3, 7, 2, 13, steel); rect(3, 7, 1, 13, hi);
  rect(13, 7, 1, 13, steel);
  // 弧を描く屋根
  rect(5, 3, 12, 1, "#d8f4ff");
  rect(3, 4, 16, 1, "#a0dcf8");
  rect(2, 5, 18, 1, "#70c0f0");
  rect(2, 6, 18, 1, steel);
  const s = (f % 24) + 2;
  if (s < 19) { px(s + 1, 4, "#ffffff"); px(s, 5, "#ffffff"); }
  if (s > 4 && s < 17) px(s + 1, 3, "#ffffff");
  // 木製ベンチ
  rect(5, 14, 8, 1, "#f0b058"); rect(5, 15, 8, 1, "#b86c2c");
  rect(5, 17, 8, 1, "#f8c474");
  rect(6, 18, 1, 2, steel); rect(11, 18, 1, 2, steel);
  // 路線灯
  const lit = f % 48 < 36;
  rect(15, 8, 5, 10, steel);
  rect(16, 9, 3, 8, lit ? "#fffbe0" : "#e4e8f0");
  px(16, 10, "#e83848"); line(17, 10, 17, 15, "#e83848"); px(18, 15, "#e83848");
  px(17, 12, "#28a860"); px(18, 12, "#28a860"); px(16, 14, "#f0a020");
  rect(17, 18, 1, 2, steel);
  rect(2, 20, 19, 1, "#a8a4b8");
  if (lit) { dot(21, 9, "#ffc830"); dot(21, 12, "#ffc830"); dot(21, 15, "#ffc830"); }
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
return bus_shelter_glass_bench_8bit;
},
function(){
const boulder_scree_slope_8bit = (() => {
  // 山のガレ場　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  // 暗色の輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        const edge = !g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]);
        const c = g[i] || (edge ? K : "");
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
  const rocks = [
    [18, 7, 0], [16, 10, 1], [19, 11, 2], [13, 12, 2], [16, 14, 3], [19, 15, 0],
    [10, 14, 0], [12, 17, 1], [15, 18, 2], [19, 19, 3], [7, 17, 3], [9, 19, 2], [4, 19, 1], [12, 20, 0]
  ];
  const tone = [
    ["#c4b4a8", "#988680", "#6c5c60"], ["#cc8c64", "#a8603c", "#743c30"],
    ["#b09478", "#846858", "#5c4644"], ["#a4a0ac", "#7c7486", "#554c62"]
  ];
  for (let x = 2; x <= 20; x++) {
    const top = Math.round(19 - (x - 2) * 0.76) - ((x % 4) === 1 ? 1 : 0);
    for (let y = top; y <= 20; y++) {
      let a = 99, b = 99, at = 0;
      rocks.forEach((r, i) => {
        const d = Math.abs(x - r[0]) * 0.6 + Math.hypot(x - r[0], y - r[1]) * 0.6;
        if (d < a) { b = a; a = d; at = i; } else if (d < b) b = d;
      });
      const [rx, ry, c] = rocks[at];
      const v = (x - rx) + (y - ry) * 1.4;
      px(x, y, b - a < 0.55 ? "#3c2c3c" : tone[c][v < -1 ? 0 : v > 1 ? 2 : 1]);
    }
  }
  // 高山の小花
  px(5, 15, "#ffffff"); px(5, 16, "#4c9838"); px(11, 10, "#ffe050"); px(11, 11, "#4c9838");
  // 転がる小石と砂埃
  if (f < 30) {
    const t = f / 30;
    const x = Math.round(17 - t * t * 14);
    const y = Math.round(19 - (x - 2) * 0.76) - 3 - Math.abs(Math.round(Math.sin(f * 0.7) * 1));
    const py = Math.max(2, y);
    rect(x, py, 2, 2, "#e0c8b4");
    px(x + (f >> 1) % 2, py + ((f >> 2) % 2), "#8c6c60");
    if (f > 6) { dot(x + 3, py, "#b8a494"); dot(x + 4, py - 1, "#cfc0b4"); }
  } else if (f < 42) {
    const k = (f - 30) >> 2;
    rect(2, 18, 2, 2, "#e0c8b4");
    dot(4 + k, 17 - k, "#b8a494"); dot(2, 16 - k, "#cfc0b4"); dot(5 + k, 15, "#cfc0b4"); dot(3, 15 - k, "#b8a494");
  } else {
    rect(17, 5, 2, 2, "#e0c8b4"); px(18, 6, "#8c6c60");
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
return boulder_scree_slope_8bit;
},
function(){
const bg_papermaking_stream_yard_8bit = (() => {
  // 清流と和紙干しの里　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, r, c) {
    dot(x, y, c);
    if (r) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
  // 暗色の輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        const edge = !g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]);
        const c = g[i] || (edge ? K : "");
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
  rect(3, 3, 18, 18, "#8cd4ff");
  rect(3, 3, 18, 2, "#60b8f8");
  // 太陽と雲
  rect(17, 4, 2, 2, "#ffe860");
  const cl = Math.floor(f / 12) % 4;
  rect(5 + cl, 4, 4, 1, "#ffffff"); rect(6 + cl, 3, 2, 1, "#ffffff");
  // 遠山と家
  for (let x = 3; x <= 20; x++) {
    const h = 9 - Math.max(0, 3 - Math.abs(x - 14)) - Math.max(0, 2 - Math.abs(x - 6));
    rect(x, h, 1, 11 - h, "#3c8c68");
  }
  rect(3, 10, 18, 6, "#78c848");
  rect(5, 8, 5, 1, "#a85830"); rect(6, 7, 3, 1, "#a85830"); rect(6, 9, 3, 2, "#f8e0b0"); px(7, 10, "#6c3c28");
  rect(18, 7, 2, 3, "#2c7040"); px(18, 10, "#6c3c28");
  // 干し板と和紙
  const glow = Math.floor(f / 8) % 6;
  [4, 10, 16].forEach((x, i) => {
    rect(x - 0, 11, 5, 6, "#8c5830");
    rect(x + 1, 12, 3, 4, glow === i * 2 || glow === i * 2 + 1 ? "#ffffff" : "#f4ecd8");
    px(x + 1, 12, "#ffffff");
    if (glow === i * 2) spark(x + 3, 12, 1, "#ffd830");
  });
  // 清流
  rect(3, 17, 18, 4, "#2c90d8");
  rect(3, 17, 18, 1, "#1c68b0");
  for (let x = 3; x <= 20; x++) {
    if ((x + 48 - Math.floor(f / 2)) % 6 < 2) px(x, 18, "#b8f0ff");
    if ((x + 51 - Math.floor(f / 2)) % 8 < 2) px(x, 20, "#78d0f8");
  }
  rect(17, 19, 3, 2, "#a8a4b4"); px(17, 19, "#d8d4e0"); rect(5, 19, 2, 1, "#a8a4b4");
  for (const [x, y] of [[3, 3], [20, 3], [3, 20], [20, 20]]) g[y * S + x] = "";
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
return bg_papermaking_stream_yard_8bit;
}
]);
