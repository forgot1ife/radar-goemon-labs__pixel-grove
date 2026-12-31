window.pixelBatch("8521-8bit",[
function(){
const gui_boss_phase_gems_8bit = (() => {
  // 強敵の残り段階ジェム　12fps・24コマ
  const S = 24, N = 24;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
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
    post.push([Math.round(x), Math.round(y), c]);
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
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  // 鉄枠プレート
  rect(4, 6, 17, 12, "#8c90b0"); rect(3, 7, 19, 10, "#8c90b0");
  rect(4, 6, 17, 1, "#d4d8ec"); rect(4, 17, 17, 1, "#50506c");
  rect(4, 8, 17, 8, "#241c38");
  for (const x of [3, 21]) { px(x, 7, "#d4d8ec"); px(x, 16, "#d4d8ec"); rect(x, 4, 1, 3, "#8c90b0"); rect(x, 18, 1, 2, "#50506c"); }
  // 金の飾り
  rect(10, 4, 5, 2, "#f0b428"); rect(11, 3, 3, 1, "#ffe468");
  rect(10, 18, 5, 1, "#f0b428"); rect(11, 19, 3, 1, "#b87818");
  // 枠を流れる光
  const run = 4 + Math.floor(f * 16 / N);
  px(run, 6, "#ffffff"); px(run + 1, 6, "#ffffff"); px(23 - run, 17, "#d4d8ec");
  // 三連の紅玉
  const flash = f % 24 < 12 ? f % 12 : -1;
  [7, 12, 17].forEach((x, i) => {
    const hot = i === 2 && flash >= 2 && flash < 9;
    art(x - 2, 9, [
      "..L..",
      ".LWM.",
      ".LWM.",
      "LWLMd",
      ".LMd.",
      ".LMd.",
      "..d.."
    ], hot
      ? { L: "#ff9c90", W: "#ffffff", M: "#ff4048", d: "#d81c34" }
      : { L: "#ff3c48", W: "#ffb8b0", M: "#d81c34", d: "#8c0c2c" });
  });
  if (flash >= 3 && flash < 8) {
    for (const [x, y] of [[17, 10], [16, 11], [17, 11], [18, 11], [17, 12]]) dot(x, y, "#ffffff");
    dot(20, 5, "#ffd048"); dot(19, 4, "#ffd048"); dot(20, 3, "#ffd048"); dot(21, 4, "#ffd048"); dot(20, 4, "#ffffff");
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
return gui_boss_phase_gems_8bit;
},
function(){
const veh_airport_pushback_tug_8bit = (() => {
  // 空港の押し出し車　12fps・24コマ
  const S = 24, N = 24;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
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
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  // 牽引バー
  rect(2, 15, 4, 2, "#7c84a4"); rect(2, 14, 1, 4, "#c4cce0");
  // 低重心の車体
  rect(5, 12, 16, 5, "#ffc814"); rect(5, 12, 16, 1, "#ffec70"); rect(5, 16, 16, 1, "#c07c08");
  rect(19, 13, 2, 3, "#e8a008");
  // 運転室
  rect(12, 6, 8, 6, "#ffc814"); rect(12, 6, 8, 1, "#ffec70"); rect(18, 7, 2, 5, "#e8a008");
  rect(13, 8, 5, 4, "#58b4ec"); rect(15, 8, 1, 4, "#c07c08"); px(13, 8, "#e8fcff"); px(14, 9, "#e8fcff"); px(16, 8, "#e8fcff");
  rect(6, 14, 3, 1, "#3a2a44"); px(5, 14, "#fff8c8");
  // 回転灯
  rect(7, 11, 4, 1, "#50586c");
  const p = Math.floor(f / 3) % 4;
  rect(8, 8, 2, 3, "#1c64e8"); px(8, 7, "#70b4ff"); px(9, 7, "#70b4ff");
  px(p < 2 ? 8 : 9, p % 2 ? 9 : 8, "#e0f8ff");
  if (p === 0) { dot(5, 8, "#2c80f0"); dot(6, 8, "#2c80f0"); dot(6, 5, "#2c80f0"); }
  if (p === 2) { dot(12, 4, "#2c80f0"); dot(11, 5, "#2c80f0"); dot(9, 4, "#2c80f0"); dot(9, 5, "#2c80f0"); }
  // 太い車輪
  const a = Math.floor(f / 2) % 4;
  for (const cx of [8, 17]) {
    oval(cx, 17.5, 3.2, 3.2, "#2c2440");
    rect(cx - 1, 16, 3, 3, "#c4cce0");
    const sp = [[0, -1], [1, -1], [1, 0], [1, 1]][a];
    px(cx + sp[0], 17 + sp[1], "#50586c"); px(cx - sp[0], 17 - sp[1], "#50586c");
    px(cx, 17, "#f0f4ff");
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
return veh_airport_pushback_tug_8bit;
},
function(){
const bld_wooden_beehouse_alpine_8bit = (() => {
  // アルプスの養蜂館　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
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
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  // 壁
  rect(4, 10, 16, 10, "#b4702c"); rect(4, 10, 1, 10, "#d89848"); rect(19, 10, 1, 10, "#7c4420");
  // 切妻屋根
  for (let i = 0; i < 6; i++) {
    const x = 10 - i * 1.45, w = 24 - Math.round(x) * 2;
    rect(Math.round(x), 5 + i, w, 1, "#b4702c");
    rect(Math.round(x), 5 + i, 2, 1, "#e04c38"); rect(Math.round(x) + w - 2, 5 + i, 2, 1, "#9c2830");
  }
  rect(11, 8, 2, 2, "#ffe468"); px(12, 9, "#c89020");
  // 色分け巣箱
  const cols = ["#f03c40", "#2c80f0", "#ffd418", "#f4f4fc"];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) {
    const x = 5 + c * 4 - (c > 1 ? 1 : 0), y = 11 + r * 3;
    rect(x, y, 3, 2, cols[(c + r) % 4]);
    px(x + 1, y + 1, "#251728");
  }
  rect(3, 20, 18, 1, "#8c8ca8");
  // 風見
  rect(11, 3, 2, 2, "#8894ac");
  const v = Math.sin(f / N * Math.PI * 2);
  const half = Math.abs(v) > 0.5 ? 4 : 3;
  rect(12 - half, 2, half * 2, 1, "#f0b428");
  px(v >= 0 ? 12 - half : 11 + half, 3, "#f0b428");
  // 出入りする蜜蜂
  const bee = (x, y, flap) => { dot(x, y, "#ffc814"); dot(x + 1, y, "#251728"); dot(x, y - 1, flap ? "#70b4ff" : "#c8ecff"); };
  const t = f / N * Math.PI * 2;
  bee(Math.round(3 + Math.sin(t) * 1.4), Math.round(9 + Math.cos(t * 2) * 1.4), f % 4 < 2);
  bee(Math.round(19 - Math.cos(t) * 1.2), Math.round(14 + Math.sin(t) * 3), f % 4 >= 2);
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
return bld_wooden_beehouse_alpine_8bit;
},
function(){
const eq_origami_crane_bow_8bit = (() => {
  // 折り鶴の霊弓　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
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
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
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
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  const flutter = Math.round(Math.sin(f / N * Math.PI * 4));
  // 弦
  line(5, 3, 5, 20, "#c4cce0");
  // 白竹の弓幹
  for (let y = 3; y <= 20; y++) {
    const u = (y - 11.5) / 8.5;
    const x = Math.round(5 + 9 * (1 - u * u));
    px(x, y, "#fff8d8"); px(x + 1, y, "#b8c478");
    if (y === 6 || y === 17) { px(x, y, "#e83844"); px(x + 1, y, "#a01430"); }
  }
  // 折り紙の翼
  art(14, 4 + (flutter > 0 ? 1 : 0), [
    "......R",
    "....RRr",
    "..WWRr.",
    ".WWWr..",
    "WWwr...",
    ".ww...."
  ], { R: "#f0303c", r: "#a81830", W: "#ffffff", w: "#c0c8e0" });
  art(14, 13 - (flutter < 0 ? 1 : 0), [
    ".WW....",
    "WWwR...",
    ".wwRR..",
    "..wrRR.",
    "....rRR",
    "......r"
  ], { R: "#f0303c", r: "#a81830", W: "#ffffff", w: "#c0c8e0" });
  // 金の光矢
  rect(4, 11, 15, 2, "#ffc820"); rect(4, 11, 15, 1, "#fff080");
  art(18, 9, ["Y..", "YY.", "WWY", "YYO", "YO.", "O.."], { Y: "#ffd838", O: "#c88810", W: "#ffffc8" });
  rect(2, 10, 3, 1, "#f0303c"); rect(2, 13, 3, 1, "#f0303c");
  // 穂先のきらめき
  const t = f % 24;
  if (t < 10) {
    dot(20, 8, "#ffb000");
    if (t > 2 && t < 8) { dot(19, 7, "#ffb000"); dot(21, 7, "#ffb000"); dot(20, 6, "#ffb000"); dot(20, 7, "#fff488"); }
  }
  if (t >= 12 && t < 20) { dot(9, 9, "#ffb000"); dot(8, 14, "#ffb000"); }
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
return eq_origami_crane_bow_8bit;
},
function(){
const nat_snow_plant_crimson_8bit = (() => {
  // 雪から伸びる紅い花穂　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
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
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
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
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  // 紅い肉厚な花穂
  art(7, 3, [
    "....LR....",
    "....LRD...",
    "...LRRD...",
    "..L.RR.D..",
    "..LRDLRD..",
    "...RLRD...",
    ".L.LRDR.D.",
    ".LRDLRLRD.",
    "..RLRDRD..",
    "L.LRDLRR.D",
    "LRDLRLRDRD",
    "..RLRDRD..",
    "...DRRD...",
    "...pppq...",
    "...pqqq..."
  ], { L: "#ff7060", R: "#e81c34", D: "#98082c", p: "#f87888", q: "#c02848" });
  for (const [x, y] of [[9, 7], [14, 9], [8, 12], [15, 13], [11, 14]]) px(x, y, "#ffb0b8");
  // 小花の瑞々しい光
  const spots = [[11, 4], [10, 7], [13, 10], [8, 13], [14, 13]];
  const k = Math.floor(f / 8) % spots.length;
  px(spots[k][0], spots[k][1], "#ffd0c0");
  if (f % 8 >= 2 && f % 8 < 6) px(spots[k][0] + 1, spots[k][1], "#ffffff");
  // 残雪
  oval(7, 18.5, 4.4, 2.4, "#ffffff"); oval(16, 18.5, 4.6, 2.4, "#ffffff"); oval(11.5, 19.5, 6, 1.6, "#ffffff");
  rect(4, 20, 16, 1, "#b0c0e8"); rect(6, 19, 3, 1, "#d4def8"); rect(15, 19, 4, 1, "#d4def8");
  // 落葉
  line(3, 16, 6, 17, "#a87034"); line(20, 16, 17, 17, "#a87034");
  px(10, 18, "#8c5424"); px(11, 19, "#8c5424"); px(14, 20, "#8c5424");
  // きらめく雪粒
  const flakes = [[4, 6, 0], [19, 4, 16], [4, 12, 32], [20, 11, 24], [6, 3, 40]];
  for (const [x, y, o] of flakes) {
    const t = (f + o) % N;
    if (t >= 24) continue;
    dot(x, y, "#4c90e0");
    if (t >= 6 && t < 18) { dot(x - 1, y, "#8cc4f8"); dot(x + 1, y, "#8cc4f8"); dot(x, y - 1, "#8cc4f8"); dot(x, y + 1, "#8cc4f8"); }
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
return nat_snow_plant_crimson_8bit;
},
function(){
const mon_music_box_fox_8bit = (() => {
  // オルゴール狐　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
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
  // 手前の部品は下の絵との境目に暗い線を入れて重ねる
  function stamp(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (!pal[row[i]]) continue;
        for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const n = (y + j + b) * S + x + i + a;
          if (g[n]) g[n] = K;
        }
      }
    });
    art(x, y, rows, pal);
  }
  // [y, 左端, 右端] の行の集まりを塗る
  function span(list, c) {
    for (const [y, a, b] of list) rect(a, y, b - a + 1, 1, c);
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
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
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  const P = { W: "#fffaf2", s: "#c4c0dc", P: "#ff9db0", R: "#d93a4e", Y: "#ffc629", E: "#251728", A: "#aab6c8", a: "#5d6a86" };
  // 尻尾
  span([[17, 12, 18], [18, 12, 17], [16, 15, 19], [15, 16, 19], [14, 16, 19]], P.W);
  span([[18, 13, 16], [17, 17, 18], [16, 19, 19], [15, 19, 19]], P.s);
  rect(13, 14, 1, 5, K);
  // ぜんまい鍵（回転で幅が変わる）
  const turn = [0, 1, 2, 1][Math.floor(f / 3) % 4];
  const keys = [["YY.YY", "Y.Y.Y", "YY.YY"], [".Y.Y.", ".YYY.", ".Y.Y."], ["..Y..", "..Y..", "..Y.."]];
  rect(17, 11, 1, 3, "#d8920c");
  art(15, 8, keys[turn], P);
  const bob = f % 24 >= 18 ? 1 : 0;
  // 胴と前足
  span([[13, 5, 10], [14, 4, 11], [15, 4, 12], [16, 4, 12], [17, 4, 12], [18, 3, 11]], P.W);
  rect(6, 16, 1, 3, P.s);
  rect(9, 16, 1, 3, P.s);
  // 背の音盤櫛
  stamp(10, 13, ["AAAA", "AaAa", "AaAa"], P);
  const tick = Math.floor(f / 4) % 2;
  px(11 + tick * 2, 15, "#ffffff");
  stamp(2, 4 + bob, [
    ".W.......W.",
    ".WW.....WW.",
    ".WPW...WPW.",
    ".WWWWWWWWW.",
    "WWWWWWWWWWW",
    "WWEWWWWWEWW",
    "WPEWWEWWEPW",
    ".sWWWWWWWs.",
    "..sRRYRRs.."
  ], P);
  if (f % 48 >= 44) { px(4, 9 + bob, P.W); px(10, 9 + bob, P.W); }
  for (const [start, x] of [[0, 16], [24, 19]]) {
    const t = (f - start + 48) % 48;
    if (t >= 24) continue;
    const y = 6 - Math.floor(t / 6);
    dot(x, y, "#c97800"); dot(x + 1, y, "#c97800"); dot(x + 1, y - 1, "#c97800"); dot(x + 1, y - 2, "#c97800"); dot(x + 2, y - 2, "#ffb000");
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
return mon_music_box_fox_8bit;
},
function(){
const char_washi_paper_maker_8bit = (() => {
  // 紙漉き職人　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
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
  // 手前の部品は下の絵との境目に暗い線を入れて重ねる
  function stamp(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (!pal[row[i]]) continue;
        for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const n = (y + j + b) * S + x + i + a;
          if (g[n]) g[n] = K;
        }
      }
    });
    art(x, y, rows, pal);
  }
  // [y, 左端, 右端] の行の集まりを塗る
  function span(list, c) {
    for (const [y, a, b] of list) rect(a, y, b - a + 1, 1, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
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
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  const P = { h: "#4a2c2a", H: "#ffffff", r: "#d8424a", S: "#ffd0a8", E: "#251728", P: "#ff8d8d", M: "#a83248", N: "#2f4f96", n: "#213670", L: "#5578c4" };
  const w = Math.sin(f * Math.PI / 12);
  const dx = Math.round(w), dy = Math.round(Math.cos(f * Math.PI / 12) * 0.7);
  // 作務衣
  span([[9, 8, 15], [10, 6, 17], [11, 5, 18], [12, 5, 18], [13, 6, 17], [14, 7, 16]], P.N);
  line(9, 9, 11, 12, P.H);
  line(14, 9, 12, 12, P.H);
  rect(5, 11, 1, 2, P.L);
  rect(18, 11, 1, 2, P.n);
  stamp(8, 2, [
    "..hhhh..",
    ".hhhhhh.",
    "HHHrrHHH",
    "hSSSSSSh",
    "SSESSESS",
    ".PSMMSP.",
    "..SSSS.."
  ], P);
  // 水桶
  span([[16, 3, 20], [17, 3, 20], [18, 3, 20], [19, 4, 19], [20, 4, 19]], "#c98845");
  span([[16, 4, 19]], "#62c8f0");
  for (const x of [7, 12, 17]) rect(x, 17, 1, 4, "#8f5728");
  rect(4, 18, 16, 1, "#6d3b22");
  rect(4, 17, 2, 1, "#f0b46a");
  px(5 + Math.floor(f / 4) % 6, 16, "#d8f6ff");
  px(18 - Math.floor(f / 4) % 6, 16, "#d8f6ff");
  // 簀桁と両手
  const paper = ["TWWWWWWWWWWWWT", "TWWWWWWWWWWWWT"].map((r, j) => r.split("").map((c, i) => c === "W" && (i + j * 2 + Math.floor(f / 3)) % 8 === 0 ? "w" : c).join(""));
  stamp(5 + dx, 12 + dy, ["TTTTTTTTTTTTTT", ...paper, "TTTTTTTTTTTTTT"], { T: "#e8a252", W: "#ffffff", w: "#cfe3f2" });
  stamp(4 + dx, 13 + dy, ["SS", "SS"], P);
  stamp(18 + dx, 13 + dy, ["SS", "SS"], P);
  if (w > 0.5) { dot(21, 11, "#2a9fd8"); dot(20, 9, "#2a9fd8"); dot(21, 8, "#62c8f0"); }
  if (w < -0.5) { dot(2, 11, "#2a9fd8"); dot(3, 9, "#2a9fd8"); dot(2, 8, "#62c8f0"); }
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
return char_washi_paper_maker_8bit;
},
function(){
const tool_wood_mortise_gauge_8bit = (() => {
  // 白木の毛引　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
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
  // 手前の部品は下の絵との境目に暗い線を入れて重ねる
  function stamp(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (!pal[row[i]]) continue;
        for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const n = (y + j + b) * S + x + i + a;
          if (g[n]) g[n] = K;
        }
      }
    });
    art(x, y, rows, pal);
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, size, c) {
    dot(x, y, c);
    if (size > 1) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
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
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  const dx = Math.round(Math.sin(f * Math.PI / 24) * 1.4);
  // 角棒
  rect(3 + dx, 11, 17, 3, "#e9b366");
  rect(3 + dx, 11, 17, 1, "#ffd99a");
  rect(3 + dx, 13, 17, 1, "#b8763a");
  // 二本の銀針
  for (const x of [15, 18]) {
    rect(x + dx, 14, 1, 4, "#c8d4e8");
    px(x + dx, 14, "#7988a8");
    px(x + dx, 17, "#ffffff");
  }
  // 胴
  stamp(6, 6, [
    "LLLLLLLL",
    "OOOOOOOD",
    "OoOOOoOD",
    "OOooOOOD",
    "OOOOOOOD",
    "DDDDDDDD",
    "kkkkkkkk",
    "OOOOOOOD",
    "OOoooOOD",
    "OoOOOoOD",
    "OOOOOOOD",
    "DDDDDDDD"
  ], { L: "#ffdca0", O: "#d9964c", o: "#b06c30", D: "#8a4e24", k: "#4a2a1c" });
  rect(6, 11, 8, 1, "#ffd99a");
  rect(6, 12, 8, 1, "#e9b366");
  // 真鍮の締めネジ
  stamp(7, 2, [".YYYY.", "YWYYYd", ".dddd.", "..Yd.."], { Y: "#ffc62a", W: "#fff6c0", d: "#b97a10" });
  const t = f % 24;
  if (t < 8) spark(13, 3, t >= 2 && t < 6 ? 2 : 1, "#f0a800");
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
return tool_wood_mortise_gauge_8bit;
},
function(){
const ui_pipette_gradient_bar_8bit = (() => {
  // グラデーションバー　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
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
  // 手前の部品は下の絵との境目に暗い線を入れて重ねる
  function stamp(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (!pal[row[i]]) continue;
        for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const n = (y + j + b) * S + x + i + a;
          if (g[n]) g[n] = K;
        }
      }
    });
    art(x, y, rows, pal);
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
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  const G = ["#ff4fa0", "#f25cc4", "#d268e2", "#aa74f0", "#8284f6", "#5c94fa", "#38a6ff"];
  const slide = Math.sin(f * Math.PI / 24);
  const kx = 11 + Math.round(slide * 3);
  const shift = Math.round(slide * 2);
  // バー
  for (let x = 5; x <= 17; x++) {
    const c = G[Math.max(0, Math.min(6, Math.floor((x - 5 + shift) / 2)))];
    rect(x, 13, 1, 3, c);
  }
  // 両端の丸点
  stamp(2, 12, [".AAA.", "AwAAA", "AAAAA", "AAAAa", ".aaa."], { A: "#ff4fa0", a: "#bd2474", w: "#ffd5ea" });
  stamp(16, 12, [".BBB.", "BwBBB", "BBBBB", "BBBBb", ".bbb."], { B: "#38a6ff", b: "#1c62c4", w: "#d8f0ff" });
  // 中央つまみ
  stamp(kx - 2, 11, [".WWW.", "WWcWW", "WcccW", "WWcWW", "WWWWW", ".sss."], { W: "#ffffff", s: "#aab4d0", c: G[Math.max(0, Math.min(6, kx - 8))] });
  // スポイト
  const up = f % 24 < 12 ? 0 : 1;
  stamp(9, 2 + up, [
    "......DD.",
    ".....DhDD",
    "....DhDDD",
    "...SSSDD.",
    "....SSS..",
    "...GcS...",
    "..GcG....",
    ".cGG.....",
    ".c......."
  ], { D: "#4b3a78", h: "#9a86d0", S: "#c2cbe0", G: "#dff4ff", c: "#aa74f0" });
  // 色見本
  for (let i = 0; i < 4; i++) {
    const x = 3 + i * 5;
    rect(x, 19, 3, 2, G[(i * 2 + Math.floor(f / 8)) % 6]);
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
return ui_pipette_gradient_bar_8bit;
},
function(){
const ani_tufted_deer_8bit = (() => {
  // マエガミジカ　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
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
  // 手前の部品は下の絵との境目に暗い線を入れて重ねる
  function stamp(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (!pal[row[i]]) continue;
        for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const n = (y + j + b) * S + x + i + a;
          if (g[n]) g[n] = K;
        }
      }
    });
    art(x, y, rows, pal);
  }
  // [y, 左端, 右端] の行の集まりを塗る
  function span(list, c) {
    for (const [y, a, b] of list) rect(a, y, b - a + 1, 1, c);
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
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  const P = { D: "#b8928a", d: "#765a66", L: "#f0dccc", B: "#2a1a2c", b: "#5a4264", E: "#251728", W: "#ffffff", P: "#f4a4ac", N: "#3a2030" };
  const hop = f >= 30 && f < 38 ? 1 : 0;
  const ear = f % 24 >= 4 && f % 24 < 8 ? 1 : f % 24 >= 8 && f % 24 < 10 ? -1 : 0;
  const sway = Math.round(Math.sin(f * Math.PI / 12));
  // 後ろの胴と脚
  for (const [x, c] of [[3, P.d], [6, P.D], [9, P.d]]) {
    rect(x, 17 - hop, 2, 4, c);
    rect(x, 20, 2, 1, P.B);
    if (hop) px(x, 19, c);
  }
  span([[13, 4, 10], [14, 3, 12], [15, 2, 12], [16, 2, 12], [17, 3, 11]], P.d);
  rect(2, 13 - hop - (f % 16 < 4 ? 1 : 0), 2, 3, P.W);
  // 手前の脚
  for (const x of [10, 15]) {
    stamp(x, 16 - hop, ["DD", "DD", "DD", "DD", "BB"], P);
    if (hop) px(x, 20, P.B);
  }
  const y = 5 - hop;
  // 耳
  stamp(6, y + 1 - ear, ["WD..", "DPPD", ".DPD", "..DD"], P);
  stamp(17, y + 1 + (f % 48 >= 24 ? 0 : -ear), ["..DW", "DPPD", "DPD.", "DD.."], P);
  // 顔
  stamp(8, y + 1, [
    "..DDDDDDD..",
    ".DDDDDDDDD.",
    "DDDDDDDDDDD",
    "DDWEDDDWEDD",
    "DDEEDDDEEDD",
    "DPPLLLLLPPD",
    ".DLLNNNLLD.",
    "..LLLNLLL..",
    "..EWEEEWE.."
  ], P);
  px(11, y + 10, P.W); px(15, y + 10, P.W);
  // 二本の牙
  // 黒い前髪の冠毛
  stamp(11, y - 1, [".B.B.", "BBbBB", "BBBBB", ".B.B."], P);
  px(13 + sway, y - 2, P.B);
  if (f % 48 >= 44) { px(10, y + 4, P.D); px(11, y + 4, P.D); px(15, y + 4, P.D); px(16, y + 4, P.D); }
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
return ani_tufted_deer_8bit;
}
]);
